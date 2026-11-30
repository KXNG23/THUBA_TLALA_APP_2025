import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { CheckCircle2, Clock3, PackageCheck } from "lucide-react"
import { ResponsiveHeader } from "@/components/responsive-header"
import { PaymentStatusRefresh } from "@/components/payment-status-refresh"
import { createClient } from "@/lib/supabase/server"
import { formatZar } from "@/lib/payments/catalog"

export const metadata = {
  title: "Order status | Thuba Tlala",
  description: "View the payment status of your Thuba Tlala order.",
}

export default async function CheckoutConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string; cancelled?: string; failed?: string }>
}) {
  const { orderId, cancelled, failed } = await searchParams
  if (!orderId || !/^[0-9a-f-]{36}$/i.test(orderId)) notFound()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/auth/login?next=${encodeURIComponent(`/checkout/confirmation?orderId=${orderId}`)}`)

  const { data: order } = await supabase
    .from("payment_orders")
    .select("id, order_type, items, amount_cents, payment_method, payment_status, eft_reference, created_at")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .maybeSingle()

  if (!order) notFound()

  const isEft = order.payment_method === "eft"
  const isPaid = order.payment_status === "paid"
  const heading = isEft ? "EFT order placed" : isPaid ? "Payment confirmed" : cancelled ? "Checkout cancelled" : failed ? "Payment not completed" : "Confirming your payment"

  return (
    <main className="min-h-screen bg-[#f7f8f4] text-[#1d3026]">
      <ResponsiveHeader currentPage="checkout" />
      <PaymentStatusRefresh enabled={!isEft && !isPaid && !cancelled && !failed} />
      <section className="mx-auto max-w-2xl px-4 py-14 sm:py-20">
        <div className="rounded-3xl border border-[#e0e6df] bg-white p-6 shadow-sm sm:p-10">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-[#e8f0e7] text-[#245d3b]">
            {isPaid ? <CheckCircle2 className="size-8" aria-hidden="true" /> : isEft ? <PackageCheck className="size-8" aria-hidden="true" /> : <Clock3 className="size-8" aria-hidden="true" />}
          </div>
          <h1 className="mt-5 text-center text-3xl font-semibold tracking-tight text-[#173d2c]">{heading}</h1>
          <p className="mt-3 text-center text-sm leading-6 text-[#68796c]">
            {isEft
              ? "Your order is reserved while you arrange the bank transfer. It is not marked as paid until our team verifies it."
              : isPaid
                ? "Your payment has been verified and your order is confirmed."
                : cancelled
                  ? "No payment was completed. You can return to your order and try again."
                  : failed
                    ? "The payment was not completed. You can try again or choose manual EFT."
                    : "Yoco is processing the payment confirmation. This page will check for an update automatically."}
          </p>

          <dl className="mt-8 grid gap-3 rounded-2xl bg-[#f7f8f4] p-4 text-sm sm:grid-cols-2">
            <div><dt className="text-[#718176]">Order reference</dt><dd className="mt-1 font-mono font-semibold text-[#245d3b]">{order.eft_reference ?? order.id.slice(0, 8).toUpperCase()}</dd></div>
            <div><dt className="text-[#718176]">Order total</dt><dd className="mt-1 font-semibold">{formatZar(order.amount_cents)}</dd></div>
            <div><dt className="text-[#718176]">Payment method</dt><dd className="mt-1 font-semibold">{isEft ? "Manual EFT" : "Yoco card checkout"}</dd></div>
            <div><dt className="text-[#718176]">Status</dt><dd className="mt-1 font-semibold capitalize">{order.payment_status}</dd></div>
          </dl>

          {isEft ? (
            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-[#66502d]">
              Use the reference above when requesting bank details and sending proof of transfer. <a className="font-semibold underline" href={`https://wa.me/27639844453?text=${encodeURIComponent(`Hello, I need EFT bank details for order ${order.eft_reference}.`)}`} target="_blank" rel="noopener noreferrer">Contact our team on WhatsApp</a>.
            </div>
          ) : null}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={order.order_type === "stockvel" ? "/stockvel" : "/groceries"} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-[#245d3b] px-5 py-3 text-sm font-semibold text-white hover:bg-[#173d2c]">Continue shopping</Link>
            {!isPaid && !isEft ? <Link href="/contact" className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-[#dce4dc] px-5 py-3 text-sm font-semibold text-[#245d3b] hover:bg-[#f7f8f4]">Contact support</Link> : null}
          </div>
        </div>
      </section>
    </main>
  )
}
