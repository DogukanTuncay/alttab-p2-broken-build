import { notFound } from 'next/navigation'
import prisma from '@/lib/db'
import { formatTL } from '@/utils/money'
import AddToCartButton from '@/components/add_to_cart_button'

export const dynamic = 'force-dynamic'

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = await prisma.product.findUnique({ where: { id: Number(id) } })
  if (!product) notFound()

  return (
    <div className="card">
      <h1>{product.name}</h1>
      <p className="muted">Kategori: {product.category}</p>
      <p>{product.description}</p>
      <p className="price" style={{ fontSize: 22 }}>
        {formatTL(product.price)} <span className="muted">+ KDV</span>
      </p>
      <p>{product.stock > 0 ? `Stokta ${product.stock} adet` : 'Stokta yok'}</p>
      <AddToCartButton productId={product.id} disabled={product.stock <= 0} />
    </div>
  )
}
