"use client"

import { useActionState } from "react"
import Link from "next/link"

import { signIn, type AuthFormState } from "@/app/actions/auth"
import { AuthField } from "@/components/auth/AuthField"
import { primaryButton } from "@/components/auth/authStyles"

export function LoginForm() {
  const [state, formAction, isPending] = useActionState<AuthFormState, FormData>(signIn, {})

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
      <AuthField
        name="password"
        label="Senha"
        type="password"
        autoComplete="current-password"
        required
        error={state.fieldErrors?.password}
      />
      <Link
        href="/auth/forgotPassword"
        className="-mt-2 inline-flex min-h-11 items-center self-end text-sm font-semibold text-accent"
      >
        Esqueci minha senha
      </Link>

      {state.error ? (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      ) : null}

      <button type="submit" disabled={isPending} className={`${primaryButton} mt-1`}>
        {isPending ? "Entrando…" : "Entrar"}
      </button>

      <p className="text-center text-sm text-fg-muted">
        Ainda não tem conta?{" "}
        <Link href="/auth/signUp" className="inline-flex min-h-11 items-center font-semibold text-accent">
          Criar conta
        </Link>
      </p>
    </form>
  )
}
