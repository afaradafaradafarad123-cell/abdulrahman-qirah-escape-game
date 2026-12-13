import type { Metadata, Viewport } from 'next'
import './globals.css'

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

export const metadata: Metadata = {
  title: 'غرفة الهروب القرائية | The Reading Escape Room',
  description: 'مغامرة قراءة تعليمية في مكتبة الحكايات المنسية. اقرأ بعناية، فكّر بعمق، وأثبت إجابتك بالشواهد.',
  applicationName: 'غرفة الهروب القرائية',
  authors: [{ name: 'عبدالرحمن هشام' }],
  manifest: `${basePath}/manifest.webmanifest`,
  icons: {
    icon: `${basePath}/favicon.svg`,
    apple: `${basePath}/logo-square.svg`,
  },
}

export const viewport: Viewport = {
  themeColor: '#35104F',
  colorScheme: 'light',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl" className="bg-background"><body className="font-sans antialiased">{children}</body></html>
}
