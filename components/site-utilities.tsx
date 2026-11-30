"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ShoppingBasket } from "lucide-react"

export function SiteUtilities() {
  const [showSplash, setShowSplash] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 1400)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <>
      <Link
        href="/groceries"
        className="fixed bottom-5 left-5 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#245d3b] px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[#173d2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245d3b]"
      >
        <ShoppingBasket className="size-4" aria-hidden="true" />
        Groceries
      </Link>

      {showSplash ? (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-[#f7f8f4]"
          role="status"
          aria-label="Loading Thuba Tlala"
        >
          <div className="flex flex-col items-center gap-5 text-center">
            <div className="grid size-28 place-items-center rounded-full border border-[#dce4dc] bg-white shadow-[0_16px_50px_rgba(23,61,44,0.12)]">
              <Image src="/logo.png" alt="Thuba Tlala" width={92} height={92} priority />
            </div>
            <div>
              <p className="text-sm font-bold tracking-[0.18em] text-[#173d2c]">THUBA TLALA</p>
              <p className="mt-1 text-xs text-[#718176]">Fresh · Local · Affordable</p>
            </div>
            <span className="h-1 w-20 overflow-hidden rounded-full bg-[#dce4dc]" aria-hidden="true">
              <span className="block h-full w-1/2 animate-[pulse_900ms_ease-in-out_infinite] rounded-full bg-[#245d3b]" />
            </span>
          </div>
        </div>
      ) : null}
    </>
  )
}
