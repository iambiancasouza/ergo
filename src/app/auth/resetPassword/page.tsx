import type { Metadata } from "next"

import { AuthCard } from "@/components/auth/AuthCard"
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm"

export const metadata: Metadata = { title: "Nova senha" }

export default function ResetPasswordPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-env(safe-area-inset-top))] w-full max-w-md flex-col justify-center px-4 pt-6 pb-[calc(3rem+env(safe-area-inset-bottom))]">
      <AuthCard
        title="Nova senha"
        subtitle="Escolha a senha que vai usar daqui em diante."
        back={{ href: "/", label: "Voltar para o início" }}
      >
        <ResetPasswordForm />
      </AuthCard>
    </main>
  )
}
