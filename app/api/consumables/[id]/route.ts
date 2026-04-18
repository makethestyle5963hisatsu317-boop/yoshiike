import { NextRequest, NextResponse } from 'next/server'
import { updateConsumable, deleteConsumable } from '@/lib/db/consumables'

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const body = await request.json()
  const updated = updateConsumable(Number(params.id), body)
  if (!updated) return NextResponse.json({ error: '見つかりません' }, { status: 404 })
  return NextResponse.json(updated)
}

export function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  deleteConsumable(Number(params.id))
  return new NextResponse(null, { status: 204 })
}
