import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { applyKdv, round2 } from '@/utils/money'

export async function POST(req: Request) {
  const body: any = await req.json()
  const items: any[] = body.items || []

  const products = await prisma.product.findMany({ where: { id: { in: items.map((i) => Number(i.id)) } } })

  let net = 0
  for (const i of items) {
    const p = products.find((x) => x.id === Number(i.id))
    if (p) net += p.price * Number(i.qty)
  }

  return NextResponse.json({
    net: round2(net),
    total: round2(applyKdv(net)),
  })
}
