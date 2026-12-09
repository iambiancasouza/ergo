"use server"

import { refresh, revalidatePath } from "next/cache"

import { avatarBucket, avatarFileSchema, avatarPath, isJpeg } from "@/lib/avatarImage"
import { createClient } from "@/lib/supabase/server"
import { targetSecondsSchema } from "@/lib/targetTime"

type ActionResult = { ok: true } | { ok: false; error: string }

const sessionExpired: ActionResult = { ok: false, error: "Sua sessão expirou. Entre de novo." }

type SupabaseClient = Awaited<ReturnType<typeof createClient>>

async function currentAvatarPath(supabase: SupabaseClient): Promise<string | null> {
  const { data } = await supabase.from("profiles").select("avatar_path").maybeSingle()
  return data?.avatar_path ?? null
}

// A foto antiga que sobrar não quebra nada (ninguém mais aponta para ela): só fica registrado.
async function removeFile(supabase: SupabaseClient, path: string) {
  const { error } = await supabase.storage.from(avatarBucket).remove([path])
  if (error) console.error(`Foto ${path} não apagada: ${error.message}`)
}

export async function updateAvatar(formData: FormData): Promise<ActionResult> {
  const parsed = avatarFileSchema.safeParse(formData.get("avatar"))
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Envie uma imagem." }
  const bytes = new Uint8Array(await parsed.data.arrayBuffer())
  if (!isJpeg(bytes)) return { ok: false, error: "Envie uma imagem." }

  const supabase = await createClient()
  const { data: claims } = await supabase.auth.getClaims()
  if (!claims) return sessionExpired

  const previousPath = await currentAvatarPath(supabase)
  const path = avatarPath(claims.claims.sub, Date.now())
  // O nome muda a cada envio, então o arquivo nunca muda depois de enviado: pode ficar um ano em cache.
  const { error: uploadError } = await supabase.storage
    .from(avatarBucket)
    .upload(path, bytes, { contentType: "image/jpeg", cacheControl: "31536000" })
  if (uploadError) return { ok: false, error: "Não foi possível enviar a foto." }

  const { error } = await supabase.from("profiles").update({ avatar_path: path }).eq("id", claims.claims.sub)
  if (error) {
    await removeFile(supabase, path)
    return { ok: false, error: "Não foi possível salvar a foto." }
  }

  if (previousPath) await removeFile(supabase, previousPath)
  refresh()
  return { ok: true }
}

export async function removeAvatar(): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: claims } = await supabase.auth.getClaims()
  if (!claims) return sessionExpired

  const previousPath = await currentAvatarPath(supabase)
  if (!previousPath) return { ok: true }

  const { error } = await supabase.from("profiles").update({ avatar_path: null }).eq("id", claims.claims.sub)
  if (error) return { ok: false, error: "Não foi possível remover a foto." }

  await removeFile(supabase, previousPath)
  refresh()
  return { ok: true }
}

export async function updateTargetSeconds(seconds: number): Promise<ActionResult> {
  const parsed = targetSecondsSchema.safeParse(seconds)
  if (!parsed.success) return { ok: false, error: "Escolha uma das metas." }

  const supabase = await createClient()
  const { data: claims } = await supabase.auth.getClaims()
  if (!claims) return sessionExpired

  const { error } = await supabase.from("profiles").update({ target_seconds: parsed.data }).eq("id", claims.claims.sub)
  if (error) return { ok: false, error: "Não foi possível salvar a meta." }

  // A meta aparece no Início, no treino, no Resultado e no Placar: limpa todas as rotas que o
  // navegador já tinha carregado, não só esta (o refresh() não faz isso).
  revalidatePath("/", "layout")
  return { ok: true }
}
