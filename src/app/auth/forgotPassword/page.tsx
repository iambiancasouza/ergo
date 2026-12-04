import { Suspense } from "react"
import type { Metadata } from "next"

import { AuthCard } from "@/components/auth/AuthCard"
import { AuthErrorNotice } from "@/components/auth/AuthErrorNotice"
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm"

export const metadata: Metadata = { title: "Esqueci minha senha" }

export default function ForgotPasswordPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-env(safe-area-inset-top))] w-full max-w-md flex-col justify-center px-4 pt-6 pb-[calc(3rem+env(safe-area-inset-bottom))]">
      <AuthCard
        title="Esqueci minha senha"
        subtitle="Enviamos um link para você criar uma nova."
        back={{ href: "/auth/login", label: "Voltar para o login" }}
      >
        <Suspense fallback={null}>
          <AuthErrorNotice />
        </Suspense>

        <ForgotPasswordForm />
      </AuthCard>
    </main>
  )
}
