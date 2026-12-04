import { NextResponse, type NextRequest } from "next/server"

import { createClient } from "@/lib/supabase/server"

const resetPasswordPath = "/auth/resetPassword"

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get("code")
  // Só um destino permitido: aceitar qualquer caminho deixaria o link mandar a pessoa para outro site.
  const isPasswordReset = searchParams.get("next") === resetPasswordPath

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(`${origin}${isPasswordReset ? resetPasswordPath : "/"}`)
  }

  const failurePath = isPasswordReset ? "/auth/forgotPassword?erro=link" : "/auth/login?erro=google"
  return NextResponse.redirect(`${origin}${failurePath}`)
}
