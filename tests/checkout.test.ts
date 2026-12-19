import { describe, it, expect, vi, beforeEach } from 'vitest'
import { findStockShortages, shortageMessage, validateCheckoutForm } from '@/lib/checkout'

const db = vi.hoisted(() => ({
  products: [] as any[],
  failOrderCreate: false,
  orderCreate: vi.fn(),
  productUpdate: vi.fn(),
}))

const cartMock = vi.hoisted(() => ({ lines: [] as any[], saveCart: vi.fn() }))

vi.mock('next/headers', () => ({
  cookies: async () => ({ get: () => undefined, set: () => {} }),
}))

vi.mock('@/lib/cart', () => ({
  getCart: async () => cartMock.lines,
  saveCart: cartMock.saveCart,
}))

vi.mock('@/lib/db', () => {
  const tx = {
    product: {
      findMany: async () => db.products,
      findUnique: async ({ where }: any) => db.products.find((p) => p.id === where.id),
      updateMany: async (args: any) => {
        db.productUpdate(args)
        return { count: 1 }
      },
    },
    customer: {
      findUnique: async () => null,
      create: async ({ data }: any) => ({ id: 7, ...data }),
    },
    order: {
      create: async ({ data }: any) => {
        db.orderCreate(data)
        if (db.failOrderCreate) throw new Error('db down')
        return { id: 42, total: data.total }
      },
    },
  }
  return { default: { $transaction: (fn: any) => fn(tx) } }
})

import { POST } from '@/app/api/orders/route'

const post = (body: any) =>
  POST(new Request('http://test/api/orders', { method: 'POST', body: JSON.stringify(body) }))

const validBody = { name: 'Ayşe Yılmaz', email: 'ayse@example.com' }

describe('validateCheckoutForm', () => {
  it('boş ad soyad ve boş e-postayı alan bazında işaretler', () => {
    expect(validateCheckoutForm({ name: '  ', email: '' })).toEqual({
      name: 'Ad soyad boş bırakılamaz.',
      email: 'E-posta boş bırakılamaz.',
    })
  })

  it('geçersiz e-postayı işaretler', () => {
    expect(validateCheckoutForm({ name: 'Ayşe', email: 'ayse@' }).email).toMatch(/Geçerli bir e-posta/)
  })

  it('geçerli formda hata dönmez', () => {
    expect(validateCheckoutForm({ name: 'Ayşe', email: ' ayse@example.com ' })).toEqual({})
  })
})

describe('findStockShortages', () => {
  const products = [
    { id: 1, name: 'French Press', stock: 3 },
    { id: 2, name: 'Termos', stock: 60 },
  ]

  it('yalnızca stoğu yetmeyen ürünleri döner', () => {
    const s = findStockShortages(
      [
        { productId: 1, quantity: 5 },
        { productId: 2, quantity: 5 },
      ],
      products
    )
    expect(s).toEqual([{ productId: 1, name: 'French Press', requested: 5, available: 3 }])
    expect(shortageMessage(s[0])).toBe('French Press: yalnızca 3 adet kaldı (sepetinizde 5 adet).')
  })

  it('satıştan kalkmış ürünü stok yok olarak raporlar', () => {
    const s = findStockShortages([{ productId: 9, quantity: 1 }], products)
    expect(s[0].available).toBe(0)
    expect(shortageMessage(s[0])).toMatch(/stokta kalmadı/)
  })
})

describe('POST /api/orders', () => {
  beforeEach(() => {
    db.products = [{ id: 1, name: 'French Press', price: 100, stock: 3 }]
    db.failOrderCreate = false
    db.orderCreate.mockClear()
    db.productUpdate.mockClear()
    cartMock.lines = [{ productId: 1, quantity: 2 }]
    cartMock.saveCart.mockClear()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('geçersiz alanlarda 400 ve alan hataları döner, sipariş oluşturmaz', async () => {
    const res = await post({ name: '', email: 'gecersiz' })
    const data = await res.json()
    expect(res.status).toBe(400)
    expect(Object.keys(data.fieldErrors)).toEqual(['name', 'email'])
    expect(data.id).toBeUndefined()
    expect(db.orderCreate).not.toHaveBeenCalled()
  })

  it('yetersiz stokta 409 ve hangi ürünün yetmediğini döner', async () => {
    cartMock.lines = [{ productId: 1, quantity: 5 }]
    const res = await post(validBody)
    const data = await res.json()
    expect(res.status).toBe(409)
    expect(data.shortages).toEqual([{ productId: 1, name: 'French Press', requested: 5, available: 3 }])
    expect(data.id).toBeUndefined()
    expect(db.orderCreate).not.toHaveBeenCalled()
    expect(cartMock.saveCart).not.toHaveBeenCalled()
  })

  it('beklenmeyen hatada başarı dönmez ve sepeti silmez', async () => {
    db.failOrderCreate = true
    const res = await post(validBody)
    const data = await res.json()
    expect(res.ok).toBe(false)
    expect(res.status).toBe(500)
    expect(data.id).toBeUndefined()
    expect(data.error).toBeTruthy()
    expect(cartMock.saveCart).not.toHaveBeenCalled()
  })

  it('başarılı siparişte sipariş numarasını döner ve stoğu düşer', async () => {
    const res = await post(validBody)
    const data = await res.json()
    expect(res.status).toBe(200)
    expect(data.id).toBe(42)
    expect(db.productUpdate).toHaveBeenCalledWith({
      where: { id: 1, stock: { gte: 2 } },
      data: { stock: { decrement: 2 } },
    })
    expect(cartMock.saveCart).toHaveBeenCalledWith([])
  })
})
