import Link from 'next/link'

export default function Header() {
  return (
    <header>
      <Link href="/" className="brand">
        Dükkan
      </Link>
      <Link href="/">Ürünler</Link>
      <Link href="/cart">Sepet</Link>
      <Link href="/orders">Siparişlerim</Link>
      <Link href="/admin">Yönetim</Link>
    </header>
  )
}
