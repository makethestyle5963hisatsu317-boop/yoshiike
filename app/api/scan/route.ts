import { NextRequest, NextResponse } from 'next/server'
import { extractClientInfo } from '@/lib/claude'
import { saveUploadedFile } from '@/lib/storage'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/gif'] as const
type AllowedType = (typeof ALLOWED_TYPES)[number]

const MAX_SIZE = 10 * 1024 * 1024 // 10MB

export async function POST(request: NextRequest) {
  const formData = await request.formData()
  const file = formData.get('file') as File | null

  if (!file) {
    return NextResponse.json({ error: 'ファイルが必要です' }, { status: 400 })
  }

  if (!ALLOWED_TYPES.includes(file.type as AllowedType)) {
    return NextResponse.json(
      { error: 'JPEG、PNG、WebP、HEIC形式の画像のみ対応しています' },
      { status: 400 }
    )
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: 'ファイルサイズは10MB以下にしてください' }, { status: 400 })
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const filename = saveUploadedFile(buffer, file.name)
  const base64 = buffer.toString('base64')

  const extracted = await extractClientInfo(base64, file.type as AllowedType)

  return NextResponse.json({ extracted, filename })
}
