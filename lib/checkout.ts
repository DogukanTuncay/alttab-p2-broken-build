import { isValidEmail } from '@/helpers/cartHelpers'

export type CheckoutForm = { name: string; email: string }
export type CheckoutFieldErrors = Partial<Record<keyof CheckoutForm, string>>

export type StockShortage = {
  productId: number
  name: string
  requested: number
  available: number
}

export class StockError extends Error {
  constructor(public shortages: StockShortage[]) {
    super('Yetersiz stok')
  }
}

export function validateCheckoutForm({ name, email }: CheckoutForm): CheckoutFieldErrors {
  const errors: CheckoutFieldErrors = {}
  if (!name.trim()) errors.name = 'Ad soyad boş bırakılamaz.'
  if (!email.trim()) errors.email = 'E-posta boş bırakılamaz.'
  else if (!isValidEmail(email.trim())) errors.email = 'Geçerli bir e-posta adresi girin (ör. ad@ornek.com).'
  return errors
}

export function findStockShortages(
  cart: { productId: number; quantity: number }[],
  products: { id: number; name: string; stock: number }[]
): StockShortage[] {
  return cart.flatMap((c) => {
    const p = products.find((x) => x.id === c.productId)
    const available = p ? p.stock : 0
    if (available >= c.quantity) return []
    return [{ productId: c.productId, name: p ? p.name : 'Ürün #' + c.productId, requested: c.quantity, available }]
  })
}

export function shortageMessage(s: StockShortage) {
  if (s.available <= 0) return `${s.name}: stokta kalmadı (sepetinizde ${s.requested} adet).`
  return `${s.name}: yalnızca ${s.available} adet kaldı (sepetinizde ${s.requested} adet).`
}
