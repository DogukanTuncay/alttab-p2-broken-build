import './globals.css'
import Header from '@/components/Header'

export const metadata = {
  title: 'Dükkan',
  description: 'Mini e-ticaret',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>
        <Header />
        <main>{children}</main>
      </body>
    </html>
  )
}
