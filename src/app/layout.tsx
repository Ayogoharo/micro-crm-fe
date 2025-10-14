import type { Metadata } from 'next'
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter'
import { ThemeProvider } from '@/infrastructure/config/ThemeContext'
import { AuthProvider } from '@/features/authentication'

export const metadata: Metadata = {
  title: 'Micro CRM',
  description: 'CRM for Local Services',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" style={{ overflow: 'hidden' }}>
      <body style={{ overflow: 'hidden' }}>
        <AppRouterCacheProvider>
          <ThemeProvider>
            <AuthProvider>{children}</AuthProvider>
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  )
}
