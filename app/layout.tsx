import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import { SiteUtilities } from "@/components/site-utilities"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Thuba Tlala | Community groceries, fairly priced",
  description:
    "Shop quality groceries with your community. Thuba Tlala makes everyday food more affordable through collective buying.",
  generator: "v0.app",
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#173d2c",
  colorScheme: "light",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <SiteUtilities />
      </body>
    </html>
  )
}
