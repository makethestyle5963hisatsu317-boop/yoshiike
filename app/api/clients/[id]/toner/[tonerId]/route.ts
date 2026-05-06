import { NextRequest, NextResponse } from 'next/server'
import { deleteTonerLevel } from '@/lib/db/toner'

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string; tonerId: string } }
) {
  deleteTonerLevel(Number(params.tonerId))
  return new NextResponse(null, { status: 204 })
}
