"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export function PaymentStatusRefresh({ enabled }: { enabled: boolean }) {
  const router = useRouter()

  useEffect(() => {
    if (!enabled) return
    let refreshCount = 0
    const timer = window.setInterval(() => {
      refreshCount += 1
      router.refresh()
      if (refreshCount >= 10) window.clearInterval(timer)
    }, 3000)
    return () => window.clearInterval(timer)
  }, [enabled, router])

  return null
}
