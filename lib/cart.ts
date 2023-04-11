import { cookies } from 'next/headers'
import { CART_COOKIE } from './config'
import { parseCart, serializeCart, CartLine } from '@/utils/cart_cookie'

export async function getCart(): Promise<CartLine[]> {
  const store = await cookies()
  return parseCart(store.get(CART_COOKIE)?.value)
}

export async function saveCart(lines: CartLine[]) {
  const store = await cookies()
  store.set(CART_COOKIE, serializeCart(lines), { path: '/', maxAge: 60 * 60 * 24 * 7 })
}
