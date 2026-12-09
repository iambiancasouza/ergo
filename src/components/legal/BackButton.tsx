"use client"

import { useRouter } from "next/navigation"

export function BackButton() {
  const router = useRouter()

  function goBack() {
    if (window.history.length > 1) {
      router.back()
      return
    }
    // Aba nova, aberta pelo cadastro: volta para ele. Quem já entrou é levado ao Início pelo proxy.
    router.push("/auth/signUp")
  }

  return (
    <button type="button" onClick={goBack} className="-ml-2 inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 px-2 text-fg-muted">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Voltar
    </button>
  )
}
