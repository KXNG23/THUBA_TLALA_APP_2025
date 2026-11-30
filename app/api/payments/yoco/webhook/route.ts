import { createHmac, timingSafeEqual } from "node:crypto"
import { NextResponse, type NextRequest } from "next/server"
import { createPaymentAdminClient } from "@/lib/payments/admin"

export const runtime = "nodejs"

function isValidSignature(rawBody: string, request: NextRequest, secret: string) {
  const webhookId = request.headers.get("webhook-id")
  const timestamp = request.headers.get("webhook-timestamp")
  const signatures = request.headers.get("webhook-signature")

  if (!webhookId || !timestamp || !signatures || !/^\d+$/.test(timestamp)) return false
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 180) return false

  const encodedSecret = secret.startsWith("whsec_") ? secret.slice("whsec_".length) : secret
  let key: Buffer
  try {
    key = Buffer.from(encodedSecret, "base64")
  } catch {
    return false
  }
  if (!key.length) return false

  const expected = createHmac("sha256", key)
    .update(`${webhookId}.${timestamp}.${rawBody}`)
    .digest()
  const candidates = signatures.split(" ").map((part) => part.split(",", 2)).filter(([version, value]) => version === "v1" && value)

  return candidates.some(([, value]) => {
    const received = Buffer.from(value, "base64")
    return received.length === expected.length && timingSafeEqual(received, expected)
  })
}

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.YOCO_WEBHOOK_SECRET
  if (!webhookSecret) return NextResponse.json({ error: "Webhook secret is not configured." }, { status: 503 })

  const rawBody = await request.text()
  if (!isValidSignature(rawBody, request, webhookSecret)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 })
  }

  let event: { type?: string; payload?: { id?: string; amount?: number; currency?: string; metadata?: { orderId?: string } } }
  try {
    event = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 })
  }

  if (event.type !== "payment.succeeded" && event.type !== "payment.failed") {
    return NextResponse.json({ received: true })
  }

  const orderId = event.payload?.metadata?.orderId
  if (!orderId || !/^[0-9a-f-]{36}$/i.test(orderId)) {
    return NextResponse.json({ error: "Payment event is missing its order reference." }, { status: 400 })
  }

  const adminClient = createPaymentAdminClient()
  const { data: order, error: lookupError } = await adminClient
    .from("payment_orders")
    .select("id, amount_cents, currency, payment_status, payment_method")
    .eq("id", orderId)
    .maybeSingle()

  if (lookupError) return NextResponse.json({ error: "Could not reconcile payment." }, { status: 500 })
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 })
  if (order.payment_method !== "yoco") return NextResponse.json({ error: "Order payment method mismatch." }, { status: 400 })
  if (
    event.type === "payment.succeeded" &&
    (event.payload?.amount !== order.amount_cents || event.payload?.currency !== order.currency)
  ) {
    return NextResponse.json({ error: "Payment amount or currency mismatch." }, { status: 400 })
  }
  if (order.payment_status !== "pending") return NextResponse.json({ received: true })

  const { error: updateError } = await adminClient
    .from("payment_orders")
    .update({
      payment_status: event.type === "payment.succeeded" ? "paid" : "failed",
      yoco_payment_id: event.payload?.id ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId)
    .eq("payment_status", "pending")

  if (updateError) return NextResponse.json({ error: "Could not mark payment complete." }, { status: 500 })
  return NextResponse.json({ received: true })
}
