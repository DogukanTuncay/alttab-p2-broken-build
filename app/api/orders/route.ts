import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import prisma from '@/lib/db'
import { getCart, saveCart } from '@/lib/cart'
import { computeOrderTotals } from '@/utils/order_utils'
import { CUSTOMER_COOKIE, DEFAULT_CUSTOMER_ID } from '@/lib/config'
import { StockError, findStockShortages, validateCheckoutForm } from '@/lib/checkout'

export const dynamic = 'force-dynamic'

export async function GET() {
  const store = await cookies()
  const customerId = Number(store.get(CUSTOMER_COOKIE)?.value || DEFAULT_CUSTOMER_ID)
  const orders = await prisma.order.findMany({
    where: { customerId },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(orders)
}

export async function POST(req: Request) {
  try {
    const body: any = await req.json().catch(() => ({}))
    const name = String(body?.name ?? '').trim()
    const email = String(body?.email ?? '').trim()

    const fieldErrors = validateCheckoutForm({ name, email })
    if (Object.keys(fieldErrors).length) {
      return NextResponse.json({ error: 'Lütfen işaretli alanları düzeltin.', fieldErrors }, { status: 400 })
    }

    const cart = await getCart()
    if (!cart.length) {
      return NextResponse.json({ error: 'Sepetiniz boş.' }, { status: 400 })
    }

    const order = await prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: cart.map((c) => c.productId) } },
      })

      const shortages = findStockShortages(cart, products)
      if (shortages.length) throw new StockError(shortages)

      let customer = await tx.customer.findUnique({ where: { email } })
      if (!customer) {
        customer = await tx.customer.create({ data: { email, full_name: name } })
      }

      const lines = cart.map((c) => {
        const p = products.find((x) => x.id === c.productId)
        return { productId: p.id, name: p.name, price: p.price, quantity: c.quantity }
      })

      const totals = computeOrderTotals(lines)

      const created = await tx.order.create({
        data: {
          customerId: customer.id,
          status: 'PENDING',
          subtotal: totals.subtotal,
          discount: totals.discount,
          tax: totals.tax,
          total: totals.total,
          items: {
            create: lines.map((l) => ({ productId: l.productId, quantity: l.quantity, unitPrice: l.price })),
          },
        },
      })

      for (const l of lines) {
        const res = await tx.product.updateMany({
          where: { id: l.productId, stock: { gte: l.quantity } },
          data: { stock: { decrement: l.quantity } },
        })
        if (res.count === 0) {
          const current = await tx.product.findUnique({ where: { id: l.productId } })
          throw new StockError([
            { productId: l.productId, name: l.name, requested: l.quantity, available: current?.stock ?? 0 },
          ])
        }
      }

      return { id: created.id, total: created.total, customerId: customer.id }
    })

    // TODO: müşteriye e-posta gönder
    await saveCart([])
    const store = await cookies()
    store.set(CUSTOMER_COOKIE, String(order.customerId), { path: '/' })

    return NextResponse.json({ id: order.id, total: order.total })
  } catch (err) {
    if (err instanceof StockError) {
      return NextResponse.json(
        { error: 'Bazı ürünlerde yeterli stok yok.', shortages: err.shortages },
        { status: 409 }
      )
    }
    console.error('order error', err)
    return NextResponse.json({ error: 'Sipariş oluşturulamadı. Lütfen tekrar deneyin.' }, { status: 500 })
  }
}
