"use client"

import { useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface AuthFormProps {
  nextPath: string
}

function getAuthErrorMessage(error: unknown, isSignUp: boolean) {
  const { code, status } = (error ?? {}) as { code?: string; status?: number }

  if (code === "email_not_confirmed") {
    return "Please confirm your email address using the link in your inbox before signing in."
  }
  if (status === 429 || code === "over_request_rate_limit" || code === "over_email_send_rate_limit") {
    return "There have been too many attempts. Wait a moment, then try again."
  }
  if (!isSignUp && ["invalid_credentials", "invalid_login_credentials", "user_not_found"].includes(code ?? "")) {
    return "Invalid email or password."
  }
  if (isSignUp && code === "weak_password") {
    return "Choose a stronger password and try again."
  }
  return "We couldn’t complete that request. Please try again."
}

function getSafeNextPath(path: string) {
  return path.startsWith("/") && !path.startsWith("//") && !path.includes("\\") ? path : "/home"
}

export function AuthForm({ nextPath }: AuthFormProps) {
  const router = useRouter()
  const [isSignUp, setIsSignUp] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    setErrorMessage(null)
    setNotice(null)

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get("email") ?? "").trim()
    const password = String(formData.get("password") ?? "")
    const supabase = createClient()

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo:
              process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
          },
        })
        if (error) throw error
        if (data.session) {
          router.replace(getSafeNextPath(nextPath))
          router.refresh()
          return
        }
        setNotice("If this email can be registered, a confirmation link is on its way. Check your inbox to continue.")
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        router.replace(getSafeNextPath(nextPath))
        router.refresh()
        return
      }
    } catch (error: unknown) {
      setErrorMessage(getAuthErrorMessage(error, isSignUp))
    } finally {
      setIsSubmitting(false)
    }
  }

  function changeMode(signUp: boolean) {
    setIsSignUp(signUp)
    setErrorMessage(null)
    setNotice(null)
  }

  return (
    <section className="w-full max-w-md rounded-[1.75rem] border border-[#e1e6dc] bg-white p-6 shadow-[0_24px_70px_rgba(23,61,44,0.12)] sm:p-8">
      <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#6b7d70] transition hover:text-[#245d3b]">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to welcome
      </Link>

      <div className="mb-7 flex items-center gap-3">
        <div className="grid size-12 place-items-center overflow-hidden rounded-full border border-[#e1e6dc] bg-white">
          <Image src="/logo.png" alt="Food Bank Stockvel Club" width={46} height={46} />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#173d2c]">THUBA TLALA</p>
          <p className="mt-0.5 text-xs text-[#718176]">Fresh · Local · Affordable</p>
        </div>
      </div>

      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#a16a2b]">Your community store</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#173d2c]">
        {isSignUp ? "Create your account" : "Welcome back"}
      </h1>
      <p className="mt-2 text-sm leading-6 text-[#718176]">
        {isSignUp ? "Join your community and shop with confidence." : "Sign in to continue to fresh, fairly priced groceries."}
      </p>

      <div className="mt-6 grid grid-cols-2 rounded-full bg-[#f2f5f0] p-1" aria-label="Account access">
        <button
          type="button"
          aria-pressed={!isSignUp}
          onClick={() => changeMode(false)}
          className={`rounded-full px-4 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245d3b] ${
            !isSignUp ? "bg-white text-[#245d3b] shadow-sm" : "text-[#718176] hover:text-[#245d3b]"
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          aria-pressed={isSignUp}
          onClick={() => changeMode(true)}
          className={`rounded-full px-4 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245d3b] ${
            isSignUp ? "bg-white text-[#245d3b] shadow-sm" : "text-[#718176] hover:text-[#245d3b]"
          }`}
        >
          Create account
        </button>
      </div>

      <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-sm font-medium text-[#344c3b]">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            required
            className="min-h-12 rounded-xl border border-[#dbe3d9] bg-white px-4 text-sm text-[#1d3026] outline-none transition placeholder:text-[#97a39a] focus:border-[#39734c] focus:ring-2 focus:ring-[#39734c]/15"
            placeholder="you@example.com"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="text-sm font-medium text-[#344c3b]">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            minLength={isSignUp ? 8 : undefined}
            required
            className="min-h-12 rounded-xl border border-[#dbe3d9] bg-white px-4 text-sm text-[#1d3026] outline-none transition placeholder:text-[#97a39a] focus:border-[#39734c] focus:ring-2 focus:ring-[#39734c]/15"
            placeholder={isSignUp ? "At least 8 characters" : "Enter your password"}
          />
        </div>

        {errorMessage ? <p id="auth-error" role="alert" className="rounded-xl bg-[#fff0ee] px-4 py-3 text-sm leading-5 text-[#a13f32]">{errorMessage}</p> : null}
        {notice ? <p role="status" className="rounded-xl bg-[#edf5ec] px-4 py-3 text-sm leading-5 text-[#315f3e]">{notice}</p> : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#245d3b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#173d2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245d3b] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
          {isSubmitting ? "Please wait" : isSignUp ? "Create account" : "Sign in"}
          {!isSubmitting ? <ArrowRight className="size-4" aria-hidden="true" /> : null}
        </button>
      </form>

      <p className="mt-5 text-center text-xs leading-5 text-[#89958c]">
        {isSignUp ? "Email confirmation may be required before your first sign-in." : "Your account keeps your community shopping experience secure."}
      </p>
    </section>
  )
}
