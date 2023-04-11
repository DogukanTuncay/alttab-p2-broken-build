'use client'

import { useState } from 'react'

export default function AddToCartButton({ productId, disabled }: { productId: number; disabled?: boolean }) {
  const [qty, setQty] = useState(1)
  const [msg, setMsg] = useState('')

  async function add() {
    await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity: qty }),
    })
    setMsg('Sepete eklendi')
    setTimeout(() => setMsg(''), 2000)
  }

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} style={{ width: 70 }} />
      <button onClick={add} disabled={disabled}>
        Sepete ekle
      </button>
      {msg && <span className="muted">{msg}</span>}
    </div>
  )
}
