import Link from "next/link"
import { Check, ChevronLeft, ShieldCheck } from "lucide-react"
import { ResponsiveHeader } from "@/components/responsive-header"
import { CheckoutForm } from "@/components/checkout-form"
import { formatZar, stockvelPackages } from "@/lib/payments/catalog"

const packageFeatures: Record<keyof typeof stockvelPackages, string[]> = {
  starter: ["3kg mixed vegetables", "2kg premium meat", "1kg seasonal fruit", "Weekly delivery"],
  family: ["5kg mixed vegetables", "3kg premium meat", "2kg seasonal fruit", "Priority weekly delivery"],
  community: ["25kg mixed vegetables", "15kg premium meat", "10kg seasonal fruit", "Priority express delivery"],
  premium: ["50kg mixed vegetables", "30kg premium meat", "20kg seasonal fruit", "Dedicated account support"],
}

export default async function SubscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ package?: string }>
}) {
  const { package: packageId } = await searchParams
  const selectedId = packageId && packageId in stockvelPackages
    ? packageId as keyof typeof stockvelPackages
    : "family"
  const selectedPackage = stockvelPackages[selectedId]

  return (
    <main className="min-h-screen bg-[#f7f8f4] text-[#1d3026]">
      <ResponsiveHeader currentPage="stockvel" />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Link href="/stockvel" className="inline-flex items-center gap-1 text-sm font-medium text-[#52705c] hover:text-[#245d3b]">
          <ChevronLeft className="size-4" aria-hidden="true" /> Back to Stockvel packages
        </Link>
        <div className="mt-6 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#52705c]">Secure one-time order</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#173d2c] sm:text-4xl">Complete your Stockvel order</h1>
          <p className="mt-3 text-sm leading-6 text-[#68796c]">Choose a package, add delivery details, then pay by Visa/card through Yoco or request manual EFT. Packages are one-time purchases and do not auto-renew.</p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_0.85fr]">
          <section className="space-y-4" aria-labelledby="package-heading">
            <div>
              <h2 id="package-heading" className="text-lg font-semibold text-[#24372a]">Choose a package</h2>
              <p className="mt-1 text-sm text-[#718176]">Prices are verified again on the server before checkout.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {Object.values(stockvelPackages).map((pkg) => {
                const selected = pkg.id === selectedId
                return (
                  <Link
                    key={pkg.id}
                    href={`/subscription?package=${pkg.id}`}
                    aria-current={selected ? "true" : undefined}
                    className={`rounded-2xl border p-4 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245d3b] ${selected ? "border-[#39734c] bg-[#f2f7f1] shadow-sm" : "border-[#dce4dc] bg-white hover:border-[#a9c0ae]"}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-[#173d2c]">{pkg.name}</h3>
                      {selected ? <span className="rounded-full bg-[#245d3b] px-2.5 py-1 text-[11px] font-semibold text-white">Selected</span> : null}
                    </div>
                    <p className="mt-2 text-xl font-bold text-[#245d3b]">{formatZar(pkg.amountCents)} <span className="text-xs font-medium text-[#718176]">one-time</span></p>
                    <ul className="mt-3 space-y-1.5">
                      {packageFeatures[pkg.id].map((feature) => <li key={feature} className="flex items-center gap-2 text-xs text-[#607066]"><Check className="size-3.5 text-[#39734c]" aria-hidden="true" />{feature}</li>)}
                    </ul>
                  </Link>
                )
              })}
            </div>
          </section>

          <section className="h-fit rounded-3xl border border-[#e0e6df] bg-white p-5 shadow-sm sm:p-7" aria-labelledby="delivery-heading">
            <div className="mb-5 border-b border-[#edf0eb] pb-4">
              <p className="text-xs font-semibold uppercase tracking-[0.13em] text-[#718176]">Your selection</p>
              <h2 className="mt-1 text-xl font-semibold text-[#173d2c]">{selectedPackage.name}</h2>
              <p className="mt-1 text-2xl font-bold text-[#245d3b]">{formatZar(selectedPackage.amountCents)}</p>
              <p className="mt-1 text-xs text-[#718176]">One-time payment · no recurring charges</p>
            </div>
            <h3 id="delivery-heading" className="mb-4 text-lg font-semibold text-[#24372a]">Delivery and payment</h3>
            <CheckoutForm orderType="stockvel" packageId={selectedPackage.id} totalCents={selectedPackage.amountCents} />
            <p className="mt-4 flex items-center gap-2 text-xs leading-5 text-[#718176]"><ShieldCheck className="size-4 shrink-0 text-[#39734c]" aria-hidden="true" />Card details are entered only on Yoco&apos;s secure hosted checkout.</p>
          </section>
        </div>
      </section>
    </main>
  )
}
