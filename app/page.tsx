import { redirect } from "next/navigation"
import { SplashScreen } from "@/components/splash-screen"
import { createClient } from "@/lib/supabase/server"

export default async function WelcomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) redirect("/home")

  return <SplashScreen />
}
