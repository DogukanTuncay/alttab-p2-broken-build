import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const q = (searchParams.get('q') || '').trim()

  if (!q) {
    const all = await prisma.product.findMany({ orderBy: { id: 'asc' } })
    return NextResponse.json(all)
  }

  const sql = `SELECT * FROM Product WHERE name LIKE '%${q}%' OR description LIKE '%${q}%' ORDER BY name`
  const rows: any = await prisma.$queryRawUnsafe(sql)

  return NextResponse.json(rows)
}
