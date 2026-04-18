'use client'
import { useState, useCallback, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import CameraCapture from '@/components/scan/CameraCapture'
import ImagePreview from '@/components/scan/ImagePreview'
import ClientForm from '@/components/clients/ClientForm'
import Button from '@/components/ui/Button'
import type { ExtractedClientInfo, ClientFormData } from '@/lib/types'

type Step = 'capture' | 'analyzing' | 'confirm'

function compressImage(file: File, maxPx = 1600, quality = 0.82): Promise<Blob> {
  return new Promise((resolve) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const scale = Math.min(1, maxPx / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
      canvas.toBlob((blob) => resolve(blob ?? file), 'image/jpeg', quality)
    }
    img.src = url
  })
}

function ScanPageInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const clientId = searchParams.get('clientId')

  const [step, setStep] = useState<Step>('capture')
  const [preview, setPreview] = useState<string>('')
  const [filename, setFilename] = useState<string>('')
  const [extracted, setExtracted] = useState<ExtractedClientInfo | null>(null)
  const [error, setError] = useState('')

  const handleCapture = useCallback(async (file: File) => {
    setError('')
    const previewUrl = URL.createObjectURL(file)
    setPreview(previewUrl)
    setStep('analyzing')

    try {
      const blob = file.type === 'image/heic' ? file : await compressImage(file)
      const formData = new FormData()
      formData.append('file', blob, file.name.replace(/\.[^.]+$/, '.jpg'))

      const res = await fetch('/api/scan', { method: 'POST', body: formData })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error ?? '解析に失敗しました')
      }
      const data = await res.json()
      setExtracted(data.extracted)
      setFilename(data.filename)
      setStep('confirm')
    } catch (e) {
      setError(e instanceof Error ? e.message : '解析に失敗しました')
      setStep('capture')
    }
  }, [])

  async function handleSave(data: ClientFormData) {
    const res = await fetch('/api/clients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error('保存失敗')
    const newClient = await res.json()

    if (filename) {
      const photoData = new FormData()
      // Re-fetch the stored image and attach it to the client
      const imgRes = await fetch(`/api/uploads/${filename}`)
      if (imgRes.ok) {
        const imgBlob = await imgRes.blob()
        photoData.append('file', imgBlob, filename)
        photoData.append('photo_type', 'business_card')
        await fetch(`/api/clients/${newClient.id}/photos`, {
          method: 'POST',
          body: photoData,
        })
      }
    } else if (clientId) {
      const photoData = new FormData()
      const imgRes = await fetch(`/api/uploads/${filename}`)
      if (imgRes.ok) {
        const imgBlob = await imgRes.blob()
        photoData.append('file', imgBlob, filename)
        await fetch(`/api/clients/${clientId}/photos`, {
          method: 'POST',
          body: photoData,
        })
      }
    }

    router.push(`/clients/${newClient.id}`)
  }

  async function handleAddPhotoToExisting(data: ClientFormData) {
    if (!clientId) return handleSave(data)
    const res = await fetch(`/api/clients/${clientId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error('更新失敗')
    router.push(`/clients/${clientId}`)
  }

  function reset() {
    setStep('capture')
    setPreview('')
    setFilename('')
    setExtracted(null)
    setError('')
  }

  const initialData: Partial<ClientFormData> = extracted
    ? {
        company_name: extracted.company_name ?? '',
        contact_name: extracted.contact_name,
        title: extracted.title,
        phone: extracted.phone,
        email: extracted.email,
        address: extracted.address,
        print_purpose: extracted.print_purpose,
        preferred_paper: extracted.preferred_paper,
        common_specs: extracted.common_specs,
        budget_range: extracted.budget_range,
        printing_machines: extracted.printing_machines,
        notes: extracted.notes,
      }
    : {}

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">
          {step === 'capture' && '写真をスキャン'}
          {step === 'analyzing' && 'AI解析中...'}
          {step === 'confirm' && '内容を確認・保存'}
        </h1>
        {step !== 'capture' && (
          <Button variant="ghost" size="sm" onClick={reset}>
            やり直す
          </Button>
        )}
      </div>

      {step === 'capture' && (
        <>
          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
          )}
          <CameraCapture onCapture={handleCapture} />
          <div className="text-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push(clientId ? `/clients/${clientId}` : '/clients/new')}
            >
              手動で入力する
            </Button>
          </div>
        </>
      )}

      {(step === 'analyzing' || step === 'confirm') && preview && (
        <ImagePreview src={preview} analyzing={step === 'analyzing'} />
      )}

      {step === 'confirm' && extracted && (
        <>
          {extracted.confidence === 'low' && (
            <div className="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
              画像が不鮮明なため、一部の情報が正確でない可能性があります。内容をご確認ください。
            </div>
          )}
          <ClientForm
            initialData={initialData}
            onSubmit={clientId ? handleAddPhotoToExisting : handleSave}
            submitLabel={clientId ? '更新して保存' : '得意先として保存'}
            onCancel={reset}
          />
        </>
      )}
    </div>
  )
}

export default function ScanPage() {
  return (
    <Suspense fallback={<div className="py-8 text-center text-gray-400">読み込み中...</div>}>
      <ScanPageInner />
    </Suspense>
  )
}
