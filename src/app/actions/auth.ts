"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { z } from "zod"

import { avatarBucket } from "@/lib/avatarImage"
import { isDeleteConfirmed } from "@/lib/deleteConfirmation"
import { createClient } from "@/lib/supabase/server"

export type AuthFormState = {
  error?: string
  fieldErrors?: Partial<Record<"name" | "email" | "password", string>>
  emailSent?: boolean
}

const loginSchema = z.object({
  email: z.email({ error: "Informe um e-mail válido." }),
  password: z.string().min(1, { error: "Informe a senha." }),
})

const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "Informe seu nome." })
    .max(80, { error: "Use até 80 caracteres." }),
  email: z.email({ error: "Informe um e-mail válido." }),
  password: z.string().min(8, { error: "A senha precisa de pelo menos 8 caracteres." }),
  timezone: z.string().max(64).optional(),
})

const forgotPasswordSchema = z.object({
  email: z.email({ error: "Informe um e-mail válido." }),
})

const newPasswordSchema = z.object({
  password: z.string().min(8, { error: "A senha precisa de pelo menos 8 caracteres." }),
})

function authErrorMessage(code: string | undefined): string {
  switch (code) {
    case "invalid_credentials":
      return "E-mail ou senha incorretos."
    case "user_already_exists":
      return "Já existe uma conta com esse e-mail."
    case "weak_password":
      return "Essa senha é fraca demais. Tente uma mais longa."
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Muitas tentativas seguidas. Espere um pouco e tente de novo."
    case "same_password":
      return "A nova senha precisa ser diferente da atual."
    default:
      return "Não foi possível continuar agora. Tente de novo."
  }
}

function fieldErrorsFrom(error: z.ZodError): AuthFormState["fieldErrors"] {
  const fieldErrors: AuthFormState["fieldErrors"] = {}
  for (const issue of error.issues) {
    const field = issue.path[0]
    if ((field === "name" || field === "email" || field === "password") && !fieldErrors[field]) {
      fieldErrors[field] = issue.message
    }
  }
  return fieldErrors
}

export async function signIn(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  })
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword(parsed.data)
  if (error) return { error: authErrorMessage(error.code) }

  redirect("/")
}

export async function signUp(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    timezone: formData.get("timezone") ?? undefined,
  })
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) }

  const { name, email, password, timezone } = parsed.data

  const supabase = await createClient()
  const { error } = await supabase.auth.signUp({
    email,
    password,
    // Lidos pelo gatilho handle_new_user, que cria o perfil.
    options: { data: { display_name: name, timezone } },
  })
  if (error) return { error: authErrorMessage(error.code) }

  redirect("/")
}

export async function requestPasswordReset(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") })
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) }

  const origin = (await headers()).get("origin") ?? ""

  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/auth/resetPassword`,
  })
  if (error) return { error: authErrorMessage(error.code) }

  return { emailSent: true }
}

export async function updatePassword(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = newPasswordSchema.safeParse({ password: formData.get("password") })
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) }

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (!data?.claims) return { error: "O link expirou. Peça um novo em “Esqueci minha senha”." }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password })
  if (error) return { error: authErrorMessage(error.code) }

  redirect("/")
}

export async function signInWithGoogle() {
  const origin = (await headers()).get("origin") ?? ""

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback` },
  })

  if (error || !data.url) redirect("/auth/login?erro=google")
  redirect(data.url)
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/auth")
}

export type DeleteAccountState = { error?: string }

const deleteAccountSchema = z.string().refine(isDeleteConfirmed)

export async function deleteAccount(_previous: DeleteAccountState, formData: FormData): Promise<DeleteAccountState> {
  const parsed = deleteAccountSchema.safeParse(formData.get("confirmation"))
  if (!parsed.success) return { error: "Digite excluir para confirmar." }

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (!data?.claims) return { error: "Sua sessão expirou. Entre de novo." }
  const userId = data.claims.sub

  // Fotos primeiro: se a conta sumisse antes, ninguém mais teria permissão de apagá-las.
  const avatars = supabase.storage.from(avatarBucket)
  const { data: files, error: listError } = await avatars.list(userId)
  if (listError) return { error: "Não foi possível excluir a conta. Tente de novo." }
  if (files.length > 0) {
    const { error } = await avatars.remove(files.map((file) => `${userId}/${file.name}`))
    if (error) return { error: "Não foi possível excluir a conta. Tente de novo." }
  }

  const { error } = await supabase.rpc("delete_own_account")
  if (error) return { error: "Não foi possível excluir a conta. Tente de novo." }

  // "local": a sessão já não existe no servidor; só falta apagar os cookies deste navegador.
  await supabase.auth.signOut({ scope: "local" })
  redirect("/auth")
}
