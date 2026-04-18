import { NextRequest, NextResponse } from 'next/server'
import { getConsumablesByClient, createConsumable } from '@/lib/db/consumables'

export function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const consumables = getConsumablesByClient(Number(params.id))
  return NextResponse.json(consumables)
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const body = await request.json()
  if (!body.category || !body.model_number) {
    return NextResponse.json({ error: '種類と型番は必須です' }, { status: 400 })
  }
  const consumable = createConsumable(Number(params.id), body)
  return NextResponse.json(consumable, { status: 201 })
}
