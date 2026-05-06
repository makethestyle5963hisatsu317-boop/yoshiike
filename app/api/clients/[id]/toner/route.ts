import { NextRequest, NextResponse } from 'next/server'
import { getTonerLevelsByClient, createTonerLevel } from '@/lib/db/toner'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const clientId = Number(params.id)
  const items = getTonerLevelsByClient(clientId)
  return NextResponse.json(items)
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const clientId = Number(params.id)
  const body = await request.json()
  const item = createTonerLevel(clientId, body)
  return NextResponse.json(item, { status: 201 })
}
