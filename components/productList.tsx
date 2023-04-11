'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatTL } from '@/utils/money'

export default function ProductList() {
  const [products, setProducts] = useState<any[]>([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => {
        setProducts(data)
        setLoading(false)
      })
  }, [])

  async function onSearch(e: any) {
    e.preventDefault()
    setLoading(true)
    const res = await fetch('/api/search?q=' + encodeURIComponent(q))
    const data = await res.json()
    setProducts(data)
    setLoading(false)
  }

  return (
    <div>
      <form className="row" onSubmit={onSearch}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ürün ara..." style={{ flex: 1 }} />
        <button type="submit">Ara</button>
      </form>
      {loading && <p className="muted">Yükleniyor...</p>}
      {!loading && products.length === 0 && <p>Sonuç bulunamadı.</p>}
      <div className="grid">
        {products.map((p) => (
          <div className="card" key={p.id}>
            <h3>
              <Link href={'/products/' + p.id}>{p.name}</Link>
            </h3>
            <div className="muted">{p.category}</div>
            <div className="price">{formatTL(p.price)}</div>
            <div className="muted">Stok: {p.stock}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
