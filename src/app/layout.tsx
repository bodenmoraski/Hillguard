import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '@/styles/globals.css'
import '@/lib/suppressHydrationWarning'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'HillGuard - AI Procurement Safety Gate',
  description: 'Lightweight, vendor-neutral AI procurement safety gate for congressional offices',
  keywords: ['AI', 'procurement', 'government', 'safety', 'compliance', 'NIST', 'OMB'],
  authors: [{ name: 'HillGuard Team' }],
  icons: {
    icon: '/favicon.ico',
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className} suppressHydrationWarning={true}>
        <div className="min-h-screen bg-gray-50">
          <header className="bg-white shadow-sm border-b">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <div className="flex items-center">
                  <h1 className="text-xl font-semibold text-gray-900">
                    {process.env.NEXT_PUBLIC_APP_NAME || 'HillGuard'}
                  </h1>
                  <span className="ml-2 text-sm text-gray-500">
                    AI Procurement Safety Gate
                  </span>
                </div>
                <nav className="flex space-x-4">
                  <a
                    href="/"
                    className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Home
                  </a>
                  <a
                    href="/docs"
                    className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Documentation
                  </a>
                </nav>
              </div>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </main>

          <footer className="bg-white border-t mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="text-center text-sm text-gray-500">
                <p>
                  HillGuard - A tool for evaluating AI procurement against federal compliance frameworks.
                </p>
                <p className="mt-1">
                  Compliance frameworks: OMB M-24-10, NIST AI RMF 1.0, NIST Generative AI Profile
                </p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}
