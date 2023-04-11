export function calcCartTotal(items: any[]) {
  const subtotal = items.reduce((acc, i) => acc + i.product.price * i.quantity, 0)
  const discount = subtotal >= 1000 ? subtotal * 0.1 : 0
  const tax = (subtotal - discount) * 0.2
  const total = subtotal - discount + tax

  return {
    subtotal: +subtotal.toFixed(2),
    discount: +discount.toFixed(2),
    tax: +tax.toFixed(2),
    total: +total.toFixed(2),
  }
}

export function cartItemCount(items: any[]) {
  return items.reduce((acc, i) => acc + i.quantity, 0)
}

export function groupByCategory(products: any[]) {
  const out: Record<string, any[]> = {}
  for (const p of products) {
    if (!out[p.category]) out[p.category] = []
    out[p.category].push(p)
  }
  return out
}

export function formatOrderNo(id: number) {
  return 'SP-' + String(id).padStart(6, '0')
}

export function isValidEmail(email: string) {
  return /^[^@]+@[^@]+\.[a-z]+$/.test(email)
}
