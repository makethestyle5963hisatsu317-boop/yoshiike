import LoadingSpinner from '@/components/ui/LoadingSpinner'

interface ImagePreviewProps {
  src: string
  analyzing: boolean
}

export default function ImagePreview({ src, analyzing }: ImagePreviewProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative overflow-hidden rounded-xl border border-gray-200">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="撮影画像" className="max-h-72 w-full object-contain" />
        {analyzing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/80">
            <LoadingSpinner size="lg" />
            <p className="text-sm font-medium text-gray-700">AIが解析中...</p>
          </div>
        )}
      </div>
      {analyzing && (
        <p className="text-center text-xs text-gray-500">
          数秒かかる場合があります
        </p>
      )}
    </div>
  )
}
