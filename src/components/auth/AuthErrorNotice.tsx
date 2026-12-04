"use client"

import { useSearchParams } from "next/navigation"

const errorMessages: Record<string, string> = {
  google: "Não foi possível entrar com o Google. Tente de novo.",
  link: "O link expirou ou já foi usado. Peça um novo abaixo.",
}

export function AuthErrorNotice() {
  const searchParams = useSearchParams()
  const message = errorMessages[searchParams.get("erro") ?? ""]
  if (!message) return null

  return (
    <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger">
      {message}
    </p>
  )
}
