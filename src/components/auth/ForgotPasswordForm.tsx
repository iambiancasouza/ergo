"use client"

import { useActionState } from "react"
import Link from "next/link"

import { requestPasswordReset, type AuthFormState } from "@/app/actions/auth"
import { AuthField } from "@/components/auth/AuthField"
import { primaryButton } from "@/components/auth/authStyles"

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState<AuthFormState, FormData>(requestPasswordReset, {})

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <AuthField
        name="email"
        label="E-mail"
        type="email"
        inputMode="email"
        autoComplete="email"
        required
        error={state.fieldErrors?.email}
      />

      {state.error ? (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      ) : null}

      {/* A mesma frase exista ou não a conta: assim a tela não revela quem tem cadastro. */}
      {state.emailSent ? (
        <p role="status" className="rounded-2xl border border-success/30 bg-success/10 p-4 text-sm text-success">
          Se houver uma conta com esse e-mail, enviamos um link para criar uma nova senha. Abra o link neste
          mesmo navegador.
        </p>
      ) : null}

      <button type="submit" disabled={isPending} className={`${primaryButton} mt-1`}>
        {isPending ? "Enviando…" : state.emailSent ? "Enviar de novo" : "Enviar link"}
      </button>

      <p className="text-center text-sm text-fg-muted">
        Lembrou a senha?{" "}
        <Link href="/auth/login" className="inline-flex min-h-11 items-center font-semibold text-accent">
          Entrar
        </Link>
      </p>
    </form>
  )
}
