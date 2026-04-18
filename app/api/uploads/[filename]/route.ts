import { NextRequest, NextResponse } from 'next/server'
import { getUploadedFileBuffer } from '@/lib/storage'
import path from 'path'

const MIME_MAP: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.heic': 'image/heic',
  '.gif': 'image/gif',
}

export function GET(_req: NextRequest, { params }: { params: { filename: string } }) {
  // Sanitize: only allow simple filenames, no path traversal
  const filename = path.basename(params.filename)
  const buffer = getUploadedFileBuffer(filename)

  if (!buffer) {
    return new NextResponse('Not found', { status: 404 })
  }

  const ext = path.extname(filename).toLowerCase()
  const contentType = MIME_MAP[ext] ?? 'application/octet-stream'

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
