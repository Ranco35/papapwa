import type { AppProps } from 'next/app'
import { Atkinson_Hyperlegible } from 'next/font/google'
import Head from 'next/head'
import { useEffect } from 'react'
import '../styles/globals.css'

// Tipografía del Braille Institute, pensada para baja visión.
const font = Atkinson_Hyperlegible({ weight: ['400', '700'], subsets: ['latin'], display: 'swap' })

export default function App({ Component, pageProps }: AppProps) {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
  }, [])

  return (
    <>
      <Head>
        <title>Mensajes para Papá</title>
        <meta name="description" content="Mensajes grandes y subtítulos en vivo para conversar con papá" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </Head>
      <div className={font.className}>
        <Component {...pageProps} />
      </div>
    </>
  )
}
