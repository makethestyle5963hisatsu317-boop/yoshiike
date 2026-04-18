import { NextRequest, NextResponse } from 'next/server'
import { getClient, updateClient, deleteClient } from '@/lib/db/clients'

export function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const client = getClient(Number(params.id))
  if (!client) return NextResponse.json({ error: '見つかりません' }, { status: 404 })
  return NextResponse.json(client)
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const body = await request.json()
  const client = updateClient(Number(params.id), body)
  if (!client) return NextResponse.json({ error: '見つかりません' }, { status: 404 })
  return NextResponse.json(client)
}

export function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const client = getClient(Number(params.id))
  if (!client) return NextResponse.json({ error: '見つかりません' }, { status: 404 })
  deleteClient(Number(params.id))
  return new NextResponse(null, { status: 204 })
}
