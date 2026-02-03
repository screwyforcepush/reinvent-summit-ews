import './index.css'
import Providers from './providers'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Valize',
  description: 'Valize Platform',
  icons: {
    icon: [
      { url: '/images/valize-logo.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon/favicon.png', sizes: 'any' }
    ],
    shortcut: '/images/valize-logo.png',
    apple: [
      { url: '/images/valize-logo.png', sizes: '180x180', type: 'image/png' }
    ]
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon/favicon.png" />
        <link rel="icon" href="/images/valize-logo.png" type="image/png" />
        <link rel="shortcut icon" href="/images/valize-logo.png" type="image/png" />
        <link rel="apple-touch-icon" href="/images/valize-logo.png" />
      </head>
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
