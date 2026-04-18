import { NextRequest, NextResponse } from 'next/server'
import { listClients, createClient } from '@/lib/db/clients'

export function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q') ?? undefined
  const clients = listClients(q)
  return NextResponse.json(clients)
}

export function POST(request: NextRequest) {
  return request.json().then((body) => {
    if (!body.company_name) {
      return NextResponse.json({ error: '会社名は必須です' }, { status: 400 })
    }
    const client = createClient(body)
    return NextResponse.json(client, { status: 201 })
  })
}
