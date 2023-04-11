import { describe, it, expect } from 'vitest'
import { parseCart, serializeCart, addToCart } from '@/utils/cart_cookie'

describe('cart cookie', () => {
  it('serialize/parse round trip', () => {
    const lines = [{ productId: 3, quantity: 2 }]
    expect(parseCart(serializeCart(lines))).toEqual(lines)
  })

  it('aynı ürünü tekrar eklerse adedi artırır', () => {
    const lines = addToCart([{ productId: 3, quantity: 2 }], 3, 1)
    expect(lines).toEqual([{ productId: 3, quantity: 3 }])
  })
})
