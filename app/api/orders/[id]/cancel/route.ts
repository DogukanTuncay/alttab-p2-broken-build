import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const order = await prisma.order.update({
    where: { id: Number(id) },
    data: { status: 'CANCELLED' },
  })
  return NextResponse.json(order)
}
