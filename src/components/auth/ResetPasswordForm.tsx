"use client"

import { useActionState } from "react"

import { updatePassword, type AuthFormState } from "@/app/actions/auth"
import { AuthField } from "@/components/auth/AuthField"
import { primaryButton } from "@/components/auth/authStyles"

export function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState<AuthFormState, FormData>(updatePassword, {})

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <AuthField
        name="password"
        label="Nova senha"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        placeholder="Pelo menos 8 caracteres"
        error={state.fieldErrors?.password}
      />

      {state.error ? (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      ) : null}

      <button type="submit" disabled={isPending} className={`${primaryButton} mt-1`}>
        {isPending ? "Salvando…" : "Salvar nova senha"}
      </button>
    </form>
  )
}
