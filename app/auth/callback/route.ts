import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

function getSafeNextPath(path: string | null) {
  return path?.startsWith("/") && !path.startsWith("//") && !path.includes("\\") ? path : "/home"
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get("code")

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(new URL(getSafeNextPath(searchParams.get("next")), origin))
    }
  }

  return NextResponse.redirect(new URL("/auth/login?error=callback", origin))
}
