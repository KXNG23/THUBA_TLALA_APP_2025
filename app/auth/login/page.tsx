import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { AuthForm } from "@/components/auth/auth-form"

export const metadata: Metadata = {
  title: "Sign in | Thuba Tlala",
  description: "Sign in to your Thuba Tlala community grocery store account.",
}

type LoginPageProps = {
  searchParams: Promise<{ next?: string | string[] }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams
  const nextPath = Array.isArray(next) ? next[0] : next

  return (
    <main className="min-h-screen bg-[#f7f8f4] lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#173d2c] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="absolute -right-32 top-24 size-[26rem] rounded-full border border-white/10" aria-hidden="true" />
        <div className="absolute -right-16 top-40 size-[22rem] rounded-full border border-white/10" aria-hidden="true" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="grid size-14 place-items-center overflow-hidden rounded-full bg-white">
            <Image src="/logo.png" alt="Food Bank Stockvel Club" width={52} height={52} />
          </div>
          <div>
            <p className="text-sm font-bold tracking-[0.14em]">THUBA TLALA</p>
            <p className="mt-0.5 text-xs text-green-100/75">Fresh · Local · Affordable</p>
          </div>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-xl py-10">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#f2b45f]">A table for everyone</p>
          <h2 className="max-w-lg text-5xl font-semibold leading-[1.06] tracking-[-0.04em] xl:text-6xl">
            Better groceries, shared by your community.
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-green-100/80">
            Sign in to explore everyday essentials and make your community buying power go further.
          </p>
          <div className="relative mt-9 aspect-[1.45] overflow-hidden rounded-[1.75rem] border border-white/15 bg-white/10">
            <Image
              src="/images/grocery/fresh-produce-display.jpg"
              alt="Fresh produce at a local grocery display"
              fill
              priority
              sizes="(min-width: 1024px) 40vw, 0px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#10291e]/75 via-transparent to-transparent" />
            <p className="absolute bottom-5 left-5 text-sm font-medium text-white">Good food. Fair prices. Stronger communities.</p>
          </div>
        </div>

        <p className="relative z-10 text-xs text-green-100/60">Thuba Tlala · Community food bank and Stockvel club</p>
      </section>

      <section className="relative flex min-h-screen items-center justify-center px-5 py-8 sm:px-8">
        <nav aria-label="Main navigation" className="absolute right-5 top-5 flex items-center gap-2 sm:right-8 sm:top-8">
          <Link href="/stockvel" className="rounded-full px-3 py-2 text-sm font-semibold text-[#53675a] transition hover:bg-white hover:text-[#245d3b]">Stockvel</Link>
          <Link href="/groceries" className="rounded-full border border-[#d5ded5] bg-white px-3 py-2 text-sm font-semibold text-[#245d3b] transition hover:border-[#245d3b]">Groceries</Link>
        </nav>
        <AuthForm nextPath={nextPath ?? "/home"} />
      </section>
    </main>
  )
}
