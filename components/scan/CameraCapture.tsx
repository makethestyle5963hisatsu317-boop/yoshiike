'use client'
import { useRef } from 'react'
import Button from '@/components/ui/Button'

interface CameraCaptureProps {
  onCapture: (file: File) => void
}

export default function CameraCapture({ onCapture }: CameraCaptureProps) {
  const cameraRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) onCapture(file)
    e.target.value = ''
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex h-48 w-48 items-center justify-center rounded-2xl bg-blue-50 text-7xl">
        📷
      </div>
      <p className="text-center text-sm text-gray-600">
        名刺や見積書などを撮影すると
        <br />
        AIが自動で情報を抽出します
      </p>
      <div className="flex w-full flex-col gap-2">
        <Button
          type="button"
          size="lg"
          className="w-full"
          onClick={() => cameraRef.current?.click()}
        >
          カメラで撮影
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="lg"
          className="w-full"
          onClick={() => fileRef.current?.click()}
        >
          ファイルを選択
        </Button>
      </div>

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleChange}
      />
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  )
}
