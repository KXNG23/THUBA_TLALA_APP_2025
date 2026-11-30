"use client"

import { FormEvent, useRef, useState } from "react"
import Link from "next/link"
import { Building2, CreditCard, LoaderCircle, ShieldCheck } from "lucide-react"
import { formatZar } from "@/lib/payments/catalog"

interface ProductLine {
  productIndex: number
  quantity: number
}

interface CheckoutFormProps {
  orderType: "grocery" | "stockvel"
  productItems?: ProductLine[]
  packageId?: string
  totalCents: number
}

export function CheckoutForm({ orderType, productItems, packageId, totalCents }: CheckoutFormProps) {
  const [paymentMethod, setPaymentMethod] = useState<"yoco" | "eft">("yoco")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [eftReference, setEftReference] = useState("")
  const idempotencyKey = useRef<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)
    idempotencyKey.current ??= crypto.randomUUID()

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderType,
          paymentMethod,
          idempotencyKey: idempotencyKey.current,
          productItems,
          packageId,
          customer: {
            fullName: formData.get("fullName"),
            email: formData.get("email"),
            phone: formData.get("phone"),
            address: formData.get("address"),
          },
        }),
      })

      const result = await response.json()
      if (response.status === 401) {
        setError("Sign in to place an order. Your checkout details will need to be entered again after signing in.")
      } else if (!response.ok) {
        setError(result.error ?? "Checkout could not be started. Please try again.")
      } else if (result.checkoutUrl) {
        window.location.assign(result.checkoutUrl)
      } else if (result.eftReference) {
        setEftReference(result.eftReference)
      } else if (result.orderId) {
        window.location.assign(`/checkout/confirmation?orderId=${encodeURIComponent(result.orderId)}`)
      }
    } catch {
      setError("A network error interrupted checkout. Please retry your order.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (eftReference) {
    const message = encodeURIComponent(`Hello, I placed order ${eftReference} for ${formatZar(totalCents)} and need EFT bank details.`)
    return (
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5" aria-live="polite">
        <h3 className="text-lg font-semibold text-[#173d2c]">Your EFT order is reserved</h3>
        <p className="mt-2 text-sm text-[#52675a]">Use this reference when arranging your bank transfer:</p>
        <p className="mt-2 inline-flex rounded-lg bg-white px-3 py-2 font-mono text-lg font-bold tracking-wide text-[#245d3b]">{eftReference}</p>
        <p className="mt-3 text-sm text-[#52675a]">Order total: <strong>{formatZar(totalCents)}</strong>. Contact our team for bank details, then send proof of payment with this reference. We will confirm the order manually; it is not marked paid until verified.</p>
        <a
          href={`https://wa.me/27639844453?text=${message}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-[#245d3b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#173d2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245d3b]"
        >
          Request EFT details on WhatsApp
        </a>
      </section>
    )
  }

  return (
    <form onSubmit={handleSubmit} onChange={() => { idempotencyKey.current = null }} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm font-medium text-[#33483a]">
          <span>Full name</span>
          <input name="fullName" autoComplete="name" required maxLength={120} className="w-full rounded-xl border border-[#d7e0d7] bg-white px-3.5 py-3 outline-none focus:border-[#39734c] focus:ring-2 focus:ring-[#39734c]/15" />
        </label>
        <label className="space-y-1.5 text-sm font-medium text-[#33483a]">
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" required maxLength={254} className="w-full rounded-xl border border-[#d7e0d7] bg-white px-3.5 py-3 outline-none focus:border-[#39734c] focus:ring-2 focus:ring-[#39734c]/15" />
        </label>
        <label className="space-y-1.5 text-sm font-medium text-[#33483a]">
          <span>Phone</span>
          <input name="phone" type="tel" autoComplete="tel" required maxLength={30} className="w-full rounded-xl border border-[#d7e0d7] bg-white px-3.5 py-3 outline-none focus:border-[#39734c] focus:ring-2 focus:ring-[#39734c]/15" />
        </label>
        <label className="space-y-1.5 text-sm font-medium text-[#33483a] sm:col-span-2">
          <span>Delivery address</span>
          <textarea name="address" autoComplete="street-address" required minLength={5} maxLength={300} rows={2} className="w-full resize-y rounded-xl border border-[#d7e0d7] bg-white px-3.5 py-3 outline-none focus:border-[#39734c] focus:ring-2 focus:ring-[#39734c]/15" />
        </label>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-[#24372a]">Payment method</legend>
        <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${paymentMethod === "yoco" ? "border-[#39734c] bg-[#f2f7f1]" : "border-[#dce4dc] bg-white"}`}>
          <input type="radio" name="paymentMethod" value="yoco" checked={paymentMethod === "yoco"} onChange={() => setPaymentMethod("yoco")} className="mt-1 accent-[#245d3b]" />
          <CreditCard className="mt-0.5 size-5 text-[#245d3b]" aria-hidden="true" />
          <span><strong className="block text-sm text-[#24372a]">Pay by card with Yoco</strong><span className="mt-1 block text-xs leading-5 text-[#68796c]">Secure hosted checkout for Visa and supported cards. Your card details never enter this site.</span></span>
        </label>
        <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${paymentMethod === "eft" ? "border-[#39734c] bg-[#f2f7f1]" : "border-[#dce4dc] bg-white"}`}>
          <input type="radio" name="paymentMethod" value="eft" checked={paymentMethod === "eft"} onChange={() => setPaymentMethod("eft")} className="mt-1 accent-[#245d3b]" />
          <Building2 className="mt-0.5 size-5 text-[#245d3b]" aria-hidden="true" />
          <span><strong className="block text-sm text-[#24372a]">Manual EFT</strong><span className="mt-1 block text-xs leading-5 text-[#68796c]">We’ll provide a payment reference. Request bank details and our team will confirm your transfer manually.</span></span>
        </label>
      </fieldset>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">
          <p>{error}</p>
          {error.startsWith("Sign in") ? <Link href="/auth/login" className="mt-2 inline-block font-semibold underline">Sign in</Link> : null}
        </div>
      ) : null}

      <div className="flex items-center gap-2 text-xs text-[#6b7c70]">
        <ShieldCheck className="size-4 text-[#39734c]" aria-hidden="true" />
        One-time payment only. Stockvel packages do not auto-renew.
      </div>
      <button type="submit" disabled={isSubmitting} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#245d3b] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173d2c] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245d3b]">
        {isSubmitting ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
        {isSubmitting ? "Starting checkout…" : paymentMethod === "eft" ? "Place order and get EFT reference" : `Continue to secure checkout · ${formatZar(totalCents)}`}
      </button>
    </form>
  )
}
