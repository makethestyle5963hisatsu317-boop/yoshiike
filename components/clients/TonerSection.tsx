'use client'

import { useRef, useState } from 'react'
import type { TonerLevel, ExtractedTonerLevels } from '@/lib/types'

interface Props {
  clientId: number
  initialItems: TonerLevel[]
}

const COLORS = [
  { key: 'black_pct', label: 'ブラック', bg: 'bg-gray-900', text: 'text-white', border: 'border-gray-700' },
  { key: 'magenta_pct', label: 'マゼンタ', bg: 'bg-pink-500', text: 'text-white', border: 'border-pink-400' },
  { key: 'cyan_pct', label: 'シアン', bg: 'bg-cyan-500', text: 'text-white', border: 'border-cyan-400' },
  { key: 'yellow_pct', label: 'イエロー', bg: 'bg-yellow-400', text: 'text-gray-900', border: 'border-yellow-300' },
] as const

function TonerBar({ pct, colorKey }: { pct?: number; colorKey: string }) {
  const color = COLORS.find((c) => c.key === colorKey)!
  const value = pct ?? 0
  const alertColor =
    value <= 20 ? 'bg-red-500' : value <= 40 ? 'bg-orange-400' : color.bg

  return (
    <div className="flex items-center gap-2">
      <span className="w-16 text-xs text-gray-500">{color.label}</span>
      <div className="flex-1 h-3 rounded-full bg-gray-200 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${alertColor}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className={`w-10 text-right text-xs font-bold ${value <= 20 ? 'text-red-600' : 'text-gray-700'}`}>
        {pct !== undefined ? `${pct}%` : '—'}
      </span>
    </div>
  )
}

function TonerCard({ item, onDelete }: { item: TonerLevel; onDelete: () => void }) {
  const date = new Date(item.scanned_at).toLocaleString('ja-JP', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  })
  const hasAlert = [item.black_pct, item.magenta_pct, item.cyan_pct, item.yellow_pct].some(
    (v) => v !== undefined && v !== null && v <= 20
  )

  return (
    <div className={`rounded-lg border p-3 ${hasAlert ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'}`}>
      <div className="mb-2 flex items-start justify-between">
        <div>
          {item.machine_name && (
            <p className="text-xs font-medium text-gray-700">{item.machine_name}</p>
          )}
          <p className="text-xs text-gray-400">{date}</p>
        </div>
        <div className="flex items-center gap-2">
          {hasAlert && (
            <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
              残量少
            </span>
          )}
          <button
            onClick={onDelete}
            className="text-xs text-gray-400 hover:text-red-500"
          >
            削除
          </button>
        </div>
      </div>
      <div className="space-y-1.5">
        {COLORS.map((c) => (
          <TonerBar
            key={c.key}
            pct={(item as unknown as Record<string, number | undefined>)[c.key]}
            colorKey={c.key}
          />
        ))}
      </div>
      {item.notes && <p className="mt-2 text-xs text-gray-500">{item.notes}</p>}
    </div>
  )
}

export default function TonerSection({ clientId, initialItems }: Props) {
  const [items, setItems] = useState<TonerLevel[]>(initialItems)
  const [scanning, setScanning] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [extracted, setExtracted] = useState<ExtractedTonerLevels | null>(null)
  const [filename, setFilename] = useState<string | null>(null)
  const [machineName, setMachineName] = useState('')
  const [saving, setSaving] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleFile(file: File) {
    setScanning(true)
    setPreview(URL.createObjectURL(file))
    setExtracted(null)

    const form = new FormData()
    form.append('file', file)

    try {
      const res = await fetch('/api/scan/toner', { method: 'POST', body: form })
      const data = await res.json()
      setExtracted(data.extracted)
      setFilename(data.filename)
      setMachineName(data.extracted?.machine_name ?? '')
    } catch {
      alert('スキャンに失敗しました')
    } finally {
      setScanning(false)
    }
  }

  async function handleSave() {
    if (!extracted) return
    setSaving(true)
    try {
      const res = await fetch(`/api/clients/${clientId}/toner`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          machine_name: machineName || extracted.machine_name,
          black_pct: extracted.black_pct,
          magenta_pct: extracted.magenta_pct,
          cyan_pct: extracted.cyan_pct,
          yellow_pct: extracted.yellow_pct,
          photo_filename: filename,
          notes: extracted.notes,
        }),
      })
      const item = await res.json()
      setItems((prev) => [item, ...prev])
      setPreview(null)
      setExtracted(null)
      setFilename(null)
      setMachineName('')
    } catch {
      alert('保存に失敗しました')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('この記録を削除しますか？')) return
    await fetch(`/api/clients/${clientId}/toner/${id}`, { method: 'DELETE' })
    setItems((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-700">トナー残量</h2>
        <button
          onClick={() => fileRef.current?.click()}
          className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
        >
          撮影してスキャン
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) handleFile(f)
            e.target.value = ''
          }}
        />
      </div>

      {(scanning || preview) && (
        <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-3">
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="スキャン画像" className="mb-3 h-32 w-full rounded object-contain" />
          )}
          {scanning && (
            <p className="text-center text-sm text-blue-600">AI解析中...</p>
          )}
          {!scanning && extracted && (
            <>
              <div className="mb-3 space-y-1.5">
                {COLORS.map((c) => (
                  <TonerBar
                    key={c.key}
                    pct={(extracted as unknown as Record<string, number | undefined>)[c.key]}
                    colorKey={c.key}
                  />
                ))}
              </div>
              <input
                type="text"
                value={machineName}
                onChange={(e) => setMachineName(e.target.value)}
                placeholder="機器名（任意）"
                className="mb-2 w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
              />
              {extracted.notes && (
                <p className="mb-2 text-xs text-orange-600">{extracted.notes}</p>
              )}
              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? '保存中...' : '保存'}
                </button>
                <button
                  onClick={() => { setPreview(null); setExtracted(null); setFilename(null) }}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
                >
                  キャンセル
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {items.length > 0 ? (
        <div className="space-y-3">
          {items.map((item) => (
            <TonerCard key={item.id} item={item} onDelete={() => handleDelete(item.id)} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-400">記録がありません</p>
      )}
    </div>
  )
}
