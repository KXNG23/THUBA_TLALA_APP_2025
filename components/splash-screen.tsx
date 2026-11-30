import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Check, Leaf, Users } from "lucide-react"
import { MobileNavigation } from "@/components/mobile-navigation"

const benefits = [
  "Fair prices through collective buying",
  "Quality groceries for every household",
  "A stronger local food community",
]

export function SplashScreen() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f8f4] text-[#1d3026]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <div className="flex items-center gap-3">
          <div className="grid size-14 place-items-center overflow-hidden rounded-full border border-[#dce4dc] bg-white shadow-sm">
            <Image src="/logo.png" alt="Food Bank Stockvel Club" width={52} height={52} priority />
          </div>
          <div>
            <p className="text-sm font-bold tracking-[0.14em] text-[#173d2c]">THUBA TLALA</p>
            <p className="mt-0.5 text-xs text-[#718176]">Fresh · Local · Affordable</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
            <Link href="/stockvel" className="rounded-full px-3 py-2.5 text-sm font-semibold text-[#53675a] transition hover:bg-white hover:text-[#245d3b]">Stockvel</Link>
            <Link href="/groceries" className="rounded-full px-3 py-2.5 text-sm font-semibold text-[#53675a] transition hover:bg-white hover:text-[#245d3b]">Groceries</Link>
          </nav>
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 rounded-full border border-[#d5ded5] bg-white px-4 py-2.5 text-sm font-semibold text-[#245d3b] transition hover:border-[#245d3b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245d3b]"
          >
            Sign in <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <MobileNavigation currentPage="landing" />
        </div>
      </header>

      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-14 pt-8 sm:px-8 md:grid-cols-[1.05fr_0.95fr] md:gap-10 md:pb-20 md:pt-12 lg:gap-16 lg:px-10 lg:pt-16">
        <div className="relative z-10 max-w-2xl">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#dce4dc] bg-white px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#52705c]">
            <Leaf className="size-3.5 text-[#e19a3c]" aria-hidden="true" /> Shared tables, stronger communities
          </p>
          <h1 className="max-w-xl text-5xl font-semibold leading-[1.04] tracking-[-0.045em] text-[#173d2c] sm:text-6xl lg:text-7xl">
            Good food brings <span className="text-[#d88a2e]">us together.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-[#607066] sm:text-lg sm:leading-8">
            Bring your community together around better groceries, fairer prices, and a little more room in every household budget.
          </p>

          <ul className="mt-7 flex flex-col gap-3 text-sm font-medium text-[#425b49]">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-center gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#e8f0e7] text-[#2c7047]">
                  <Check className="size-3.5" aria-hidden="true" />
                </span>
                {benefit}
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/auth/login"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#245d3b] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(36,93,59,0.18)] transition hover:bg-[#173d2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245d3b]"
            >
              Enter the store <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <div className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium text-[#607066]">
              <Users className="size-4 text-[#d88a2e]" aria-hidden="true" /> Buying better, together
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[570px] md:ml-auto">
          <div className="absolute -right-8 -top-8 size-40 rounded-full bg-[#e7eee2] sm:size-52" aria-hidden="true" />
          <div className="absolute -bottom-10 -left-8 size-36 rounded-full bg-[#f5e7d5] sm:size-48" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-[2rem] bg-[#173d2c] p-3 shadow-[0_28px_70px_rgba(23,61,44,0.18)] sm:rounded-[2.5rem] sm:p-4">
            <div className="relative aspect-[4/4.2] overflow-hidden rounded-[1.5rem] bg-[#dfe8dc] sm:rounded-[2rem]">
              <Image
                src="/images/hero/modern-grocery-display.jpg"
                alt="Fresh grocery essentials ready for a community table"
                fill
                priority
                sizes="(max-width: 768px) 90vw, 45vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#122d20]/80 via-transparent to-transparent" />
              <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/25 bg-white/90 p-4 backdrop-blur-md sm:inset-x-7 sm:bottom-7 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#718176]">Food tastes better together</p>
                <p className="mt-1.5 text-xl font-semibold tracking-tight text-[#173d2c] sm:text-2xl">Good things start close to home.</p>
              </div>
            </div>
          </div>
          <div className="absolute -left-3 top-9 hidden rounded-2xl border border-[#e1e6dc] bg-white px-4 py-3 shadow-lg sm:block md:-left-8">
            <p className="text-xs font-medium text-[#718176]">Made for the community</p>
            <p className="mt-1 text-sm font-semibold text-[#245d3b]">Fresh · Fair · Together</p>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-[#e0e6df] px-5 py-5 text-xs text-[#718176] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
        <span>Thuba Tlala · Fresh, local, affordable.</span>
        <span>Community buying power, built around everyday essentials.</span>
      </footer>
    </main>
  )
}
