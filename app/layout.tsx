import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: "Shreyas Kapale's Portfolio Chat",
  description: 'Ask me anything about Shreyas Kapale\'s experience, skills, and projects',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
