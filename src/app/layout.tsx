import type { Metadata, Viewport } from 'next'
import { Archivo, Hanken_Grotesk, JetBrains_Mono, Anek_Devanagari, Noto_Serif_Tibetan } from 'next/font/google'
import './globals.css'

// --font-elite is the display face every tool component already uses; --font-cousine is the mono face for labels.
const display = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-elite',
  display: 'swap',
})

const body = Hanken_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-body',
  display: 'swap',
})

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-cousine',
  display: 'swap',
})

const tibetan = Noto_Serif_Tibetan({
  subsets: ['tibetan'],
  weight: ['700'],
  variable: '--font-tibetan',
  display: 'swap',
})

const deva = Anek_Devanagari({
  subsets: ['devanagari', 'latin'],
  weight: ['400', '500', '700'],
  variable: '--font-deva',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://shushant.com.np'),
  title: 'Shushant Sigdel | Program Manager & Hobby Developer',
  description: 'Program manager by day, hobby developer by night. Small tools and side projects from Kathmandu, Nepal.',
  icons: {
    icon: [
      { url: '/favicon-s.ico', sizes: 'any' },
      { url: '/icon-s-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/icon-s-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: '/apple-touch-icon-s.png',
  },
  openGraph: {
    title: 'Shushant Sigdel',
    description: 'Program manager by day, hobby developer by night.',
    url: 'https://shushant.com.np',
    siteName: 'Shushant Sigdel',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Shushant Sigdel' }],
  },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
  alternates: { types: { 'application/rss+xml': '/feed.xml' } },
}

export const viewport: Viewport = { themeColor: '#fff8e7' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable} ${mono.variable} ${deva.variable} ${tibetan.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: "try{var t=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t}catch(e){}try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion-ok')}catch(e){}",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
