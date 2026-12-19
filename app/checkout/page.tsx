'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatTL } from '@/utils/money'
import { calcCartTotal } from '@/helpers/cartHelpers'
import { CheckoutFieldErrors, StockShortage, shortageMessage, validateCheckoutForm } from '@/lib/checkout'

export default function CheckoutPage() {
  const [items, setItems] = useState<any[]>([])
  const [loaded, setLoaded] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<CheckoutFieldErrors>({})
  const [formError, setFormError] = useState('')
  const [shortages, setShortages] = useState<StockShortage[]>([])
  const [orderId, setOrderId] = useState<number | null>(null)

  useEffect(() => {
    fetch('/api/cart', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .catch(() => setFormError('Sepet yüklenemedi. Sayfayı yenileyip tekrar deneyin.'))
      .finally(() => setLoaded(true))
  }, [])

  async function submit(e: any) {
    e.preventDefault()
    setFormError('')
    setShortages([])

    const errors = validateCheckoutForm({ name, email })
    setFieldErrors(errors)
    if (Object.keys(errors).length) return

    setSending(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      })
      const data: any = await res.json().catch(() => ({}))
      if (res.ok && typeof data.id === 'number') {
        setOrderId(data.id)
        return
      }
      setFieldErrors(data.fieldErrors || {})
      setShortages(data.shortages || [])
      setFormError(data.error || 'Sipariş oluşturulamadı. Lütfen tekrar deneyin.')
    } catch {
      setFormError('Sunucuya ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.')
    } finally {
      setSending(false)
    }
  }

  if (orderId !== null) {
    return (
      <div>
        <div className="alert ok" role="status">
          Siparişiniz alındı. Sipariş numaranız: <strong>#{orderId}</strong>
        </div>
        <p>
          <Link href={'/orders/' + orderId}>Sipariş detayını gör</Link> · <Link href="/orders">Siparişlerim</Link>
        </p>
      </div>
    )
  }

  if (!loaded) return <p className="muted">Yükleniyor...</p>

  if (items.length === 0 && !formError)
    return (
      <div>
        <h1>Sipariş Oluştur</h1>
        <p>
          Sepetiniz boş. <Link href="/">Alışverişe başla</Link>
        </p>
      </div>
    )

  const totals = calcCartTotal(items)

  return (
    <div>
      <h1>Sipariş Oluştur</h1>
      <p>
        {items.length} kalem ürün — Ödenecek tutar: <strong>{formatTL(totals.total)}</strong>
      </p>

      {formError && (
        <div className="alert err" role="alert">
          <strong>{formError}</strong>
          {shortages.length > 0 && (
            <>
              <ul>
                {shortages.map((s) => (
                  <li key={s.productId}>{shortageMessage(s)}</li>
                ))}
              </ul>
              <Link href="/cart">Sepete dönüp adetleri güncelle</Link>
            </>
          )}
        </div>
      )}

      <form onSubmit={submit} noValidate className="card" style={{ display: 'grid', gap: 10, maxWidth: 400 }}>
        <div>
          <label htmlFor="checkout-name">Ad Soyad</label>
          <input
            id="checkout-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            aria-invalid={!!fieldErrors.name}
            aria-describedby={fieldErrors.name ? 'checkout-name-error' : undefined}
            style={{ width: '100%' }}
          />
          {fieldErrors.name && (
            <p id="checkout-name-error" className="field-error">
              {fieldErrors.name}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="checkout-email">E-posta</label>
          <input
            id="checkout-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            aria-invalid={!!fieldErrors.email}
            aria-describedby={fieldErrors.email ? 'checkout-email-error' : undefined}
            style={{ width: '100%' }}
          />
          {fieldErrors.email && (
            <p id="checkout-email-error" className="field-error">
              {fieldErrors.email}
            </p>
          )}
        </div>
        <button type="submit" disabled={sending}>
          {sending ? 'Gönderiliyor...' : 'Siparişi onayla'}
        </button>
      </form>
    </div>
  )
}
