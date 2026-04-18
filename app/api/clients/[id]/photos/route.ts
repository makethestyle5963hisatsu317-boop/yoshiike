import { NextRequest, NextResponse } from 'next/server'
import { getPhotosByClient, createPhoto } from '@/lib/db/photos'
import { saveUploadedFile } from '@/lib/storage'

export function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const photos = getPhotosByClient(Number(params.id))
  return NextResponse.json(photos)
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const formData = await request.formData()
  const file = formData.get('file') as File | null
  const photoType = (formData.get('photo_type') as string) || 'general'

  if (!file) {
    return NextResponse.json({ error: 'ファイルが必要です' }, { status: 400 })
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const filename = saveUploadedFile(buffer, file.name)
  const photo = createPhoto(
    Number(params.id),
    filename,
    photoType as 'business_card' | 'document' | 'general'
  )
  return NextResponse.json(photo, { status: 201 })
}
