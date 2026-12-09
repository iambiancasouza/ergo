import type { Metadata } from "next"
import Link from "next/link"

import { AuthCard, AuthDivider } from "@/components/auth/AuthCard"
import { GoogleButton } from "@/components/auth/GoogleButton"
import { SignUpForm } from "@/components/auth/SignUpForm"

export const metadata: Metadata = { title: "Criar conta" }

const legalLinkClass = "text-fg-muted"

export default function SignUpPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-env(safe-area-inset-top))] w-full max-w-md flex-col justify-center px-4 pt-6 pb-[calc(3rem+env(safe-area-inset-bottom))]">
      <AuthCard title="Criar conta" subtitle="Leva menos de um minuto.">
        <GoogleButton label="Criar conta com Google" />
        <AuthDivider />
        <SignUpForm />
      </AuthCard>

      {/* Aba nova: quem está preenchendo o cadastro não perde o que já digitou. */}
      <p className="mt-2 px-4 text-center text-sm leading-relaxed text-fg-subtle">
        Ao criar a conta, você aceita os{" "}
        <Link href="/terms" target="_blank" className={legalLinkClass}>
          Termos de uso<span className="sr-only"> (abre em nova aba)</span>
        </Link>{" "}
        e a{" "}
        <Link href="/privacy" target="_blank" className={legalLinkClass}>
          Política de privacidade<span className="sr-only"> (abre em nova aba)</span>
        </Link>
        .
      </p>
    </main>
  )
}
