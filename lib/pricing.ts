/**
 * Pricing
 *
 * Sepet ve sipariş tutarları bu modül üzerinden hesaplanır.
 * Kupon desteği için applyCoupon hazır.
 */
import { TAX_RATE } from './config'

export interface PriceLine {
  unitPrice: number
  qty: number
}

export interface PriceResult {
  net: number
  discount: number
  kdv: number
  grandTotal: number
}

const VOLUME_DISCOUNT_LIMIT = 500
const VOLUME_DISCOUNT = 0.05

export function calculateTotal(lines: PriceLine[], couponPercent = 0): PriceResult {
  const net = lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0)

  let discount = 0
  if (net >= VOLUME_DISCOUNT_LIMIT) {
    discount += net * VOLUME_DISCOUNT
  }
  if (couponPercent > 0) {
    discount += applyCoupon(net, couponPercent)
  }

  const kdv = (net - discount) * TAX_RATE
  const grandTotal = net - discount + kdv

  return {
    net: Number(net.toFixed(2)),
    discount: Number(discount.toFixed(2)),
    kdv: Number(kdv.toFixed(2)),
    grandTotal: Number(grandTotal.toFixed(2)),
  }
}

export function applyCoupon(amount: number, percent: number) {
  if (percent <= 0 || percent > 100) return 0
  return (amount * percent) / 100
}
