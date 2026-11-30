import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { createPaymentAdminClient } from "@/lib/payments/admin"
import { formatZar, groceryProducts, stockvelPackages } from "@/lib/payments/catalog"

export const runtime = "nodejs"

const checkoutSchema = z.object({
  orderType: z.enum(["grocery", "stockvel"]),
  paymentMethod: z.enum(["yoco", "eft"]),
  idempotencyKey: z.string().uuid(),
  productItems: z.array(z.object({ productIndex: z.number().int().min(0), quantity: z.number().int().min(1).max(20) })).max(30).optional(),
  packageId: z.string().optional(),
  customer: z.object({
    fullName: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(254),
    phone: z.string().trim().min(7).max(30),
    address: z.string().trim().min(5).max(300),
  }),
})

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`
  if (value && typeof value === "object") {
    const entries = Object.entries(value).sort(([a], [b]) => a.localeCompare(b))
    return `{${entries.map(([key, entry]) => `${JSON.stringify(key)}:${stableJson(entry)}`).join(",")}}`
  }
  return JSON.stringify(value)
}

export async function POST(request: NextRequest) {
  const sessionClient = await createClient()
  const { data: { user } } = await sessionClient.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Sign in before checking out." }, { status: 401 })
  }

  const parsed = checkoutSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: "Check the checkout details and try again." }, { status: 400 })
  }

  const requestData = parsed.data
  let items: Array<{ productId: string; name: string; quantity: number; unitAmountCents: number }>

  if (requestData.orderType === "grocery") {
    if (!requestData.productItems?.length || requestData.packageId) {
      return NextResponse.json({ error: "Add at least one grocery item to your cart." }, { status: 400 })
    }

    const quantities = new Map<number, number>()
    for (const line of requestData.productItems) {
      if (!groceryProducts[line.productIndex]) {
        return NextResponse.json({ error: "A selected product is unavailable." }, { status: 400 })
      }
      const totalQuantity = (quantities.get(line.productIndex) ?? 0) + line.quantity
      if (totalQuantity > 20) {
        return NextResponse.json({ error: "The maximum quantity for each product is 20." }, { status: 400 })
      }
      quantities.set(line.productIndex, totalQuantity)
    }

    items = Array.from(quantities, ([productIndex, quantity]) => {
      const product = groceryProducts[productIndex]
      return { productId: `grocery-${product.id}`, name: product.name, quantity, unitAmountCents: product.amountCents }
    })
  } else {
    const selectedPackage = requestData.packageId
      ? stockvelPackages[requestData.packageId as keyof typeof stockvelPackages]
      : undefined
    if (!selectedPackage || requestData.productItems?.length) {
      return NextResponse.json({ error: "Choose a valid Stockvel package." }, { status: 400 })
    }
    items = [{ productId: `stockvel-${selectedPackage.id}`, name: selectedPackage.name, quantity: 1, unitAmountCents: selectedPackage.amountCents }]
  }

  const amountCents = items.reduce((total, item) => total + item.unitAmountCents * item.quantity, 0)
  if (amountCents <= 0 || amountCents > 10_000_000) {
    return NextResponse.json({ error: "The order total is outside the supported checkout range." }, { status: 400 })
  }
  if (requestData.paymentMethod === "yoco" && !process.env.YOCO_SECRET_KEY) {
    return NextResponse.json({ error: "Yoco checkout is not configured yet. Please choose EFT or contact support." }, { status: 503 })
  }

  const adminClient = createPaymentAdminClient()
  const { data: existing, error: lookupError } = await adminClient
    .from("payment_orders")
    .select("id, order_type, items, amount_cents, payment_method, payment_status, customer_details, eft_reference")
    .eq("user_id", user.id)
    .eq("idempotency_key", requestData.idempotencyKey)
    .maybeSingle()

  if (lookupError) {
    return NextResponse.json({ error: "Checkout is temporarily unavailable. Please try again." }, { status: 500 })
  }

  const orderDetails = {
    orderType: requestData.orderType,
    items,
    amountCents,
    paymentMethod: requestData.paymentMethod,
    customer: requestData.customer,
  }

  let orderId = existing?.id as string | undefined
  let eftReference = existing?.eft_reference as string | null | undefined

  if (existing) {
    const existingDetails = {
      orderType: existing.order_type,
      items: existing.items,
      amountCents: existing.amount_cents,
      paymentMethod: existing.payment_method,
      customer: existing.customer_details,
    }
    if (stableJson(existingDetails) !== stableJson(orderDetails)) {
      return NextResponse.json({ error: "This checkout attempt has changed. Refresh the page to start a new one." }, { status: 409 })
    }
    if (existing.payment_status === "paid") {
      return NextResponse.json({ orderId, paid: true })
    }
  } else {
    orderId = crypto.randomUUID()
    eftReference = requestData.paymentMethod === "eft"
      ? `TT-${orderId.replaceAll("-", "").slice(0, 10).toUpperCase()}`
      : null

    const { error: insertError } = await adminClient.from("payment_orders").insert({
      id: orderId,
      user_id: user.id,
      order_type: requestData.orderType,
      items,
      amount_cents: amountCents,
      currency: "ZAR",
      payment_method: requestData.paymentMethod,
      customer_details: requestData.customer,
      idempotency_key: requestData.idempotencyKey,
      eft_reference: eftReference,
    })

    if (insertError) {
      return NextResponse.json({ error: "We could not save your order. Please try again." }, { status: 500 })
    }
  }

  if (requestData.paymentMethod === "eft") {
    return NextResponse.json({ orderId, eftReference, amount: formatZar(amountCents) })
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL).origin
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : request.nextUrl.origin

  const response = await fetch("https://payments.yoco.com/api/checkouts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.YOCO_SECRET_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": orderId as string,
    },
    body: JSON.stringify({
      amount: amountCents,
      currency: "ZAR",
      successUrl: `${origin}/checkout/confirmation?orderId=${orderId}`,
      cancelUrl: `${origin}/checkout/confirmation?orderId=${orderId}&cancelled=1`,
      failureUrl: `${origin}/checkout/confirmation?orderId=${orderId}&failed=1`,
      metadata: { orderId },
    }),
    cache: "no-store",
  }).catch(() => null)

  if (!response?.ok) {
    return NextResponse.json({ error: "Yoco could not start checkout. You can retry safely or choose EFT." }, { status: 502 })
  }

  const yocoCheckout = await response.json().catch(() => null) as { id?: string; redirectUrl?: string } | null
  if (!yocoCheckout?.id || !yocoCheckout.redirectUrl || !yocoCheckout.redirectUrl.startsWith("https://")) {
    return NextResponse.json({ error: "Yoco returned an invalid checkout response." }, { status: 502 })
  }

  const { error: updateError } = await adminClient
    .from("payment_orders")
    .update({ yoco_checkout_id: yocoCheckout.id, updated_at: new Date().toISOString() })
    .eq("id", orderId)
    .eq("user_id", user.id)

  if (updateError) {
    return NextResponse.json({ error: "Checkout started but could not be saved. Retry the same submission." }, { status: 500 })
  }

  return NextResponse.json({ orderId, checkoutUrl: yocoCheckout.redirectUrl })
}
