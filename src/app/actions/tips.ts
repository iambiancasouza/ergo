"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { dayKeyIn } from "@/lib/dayKey"
import { createClient } from "@/lib/supabase/server"
import { isKnownTipId } from "@/lib/tipsContent"
import { getProfile } from "@/services/profile.service"

type ActionResult = { ok: true } | { ok: false; error: string }

const tipIdSchema = z.int().refine(isKnownTipId)
const sessionExpired: ActionResult = { ok: false, error: "Sua sessão expirou. Entre de novo." }

// O botão fica no Início e a lista no Perfil: as duas telas precisam ver a mudança.
function revalidateTipScreens() {
  revalidatePath("/")
  revalidatePath("/profile")
}

export async function saveTip(tipId: number): Promise<ActionResult> {
  const parsed = tipIdSchema.safeParse(tipId)
  if (!parsed.success) return { ok: false, error: "Dica não encontrada." }

  const supabase = await createClient()
  const { data: claims } = await supabase.auth.getClaims()
  if (!claims) return sessionExpired

  const { timezone } = await getProfile()
  const { error } = await supabase
    .from("saved_tips")
    .upsert(
      { user_id: claims.claims.sub, tip_id: parsed.data, saved_on: dayKeyIn(new Date(), timezone) },
      { onConflict: "user_id,tip_id", ignoreDuplicates: true },
    )
  if (error) return { ok: false, error: "Não foi possível salvar a dica." }

  revalidateTipScreens()
  return { ok: true }
}

export async function unsaveTip(tipId: number): Promise<ActionResult> {
  const parsed = z.int().safeParse(tipId)
  if (!parsed.success) return { ok: false, error: "Dica não encontrada." }

  const supabase = await createClient()
  const { data: claims } = await supabase.auth.getClaims()
  if (!claims) return sessionExpired

  const { error } = await supabase
    .from("saved_tips")
    .delete()
    .eq("user_id", claims.claims.sub)
    .eq("tip_id", parsed.data)
  if (error) return { ok: false, error: "Não foi possível remover a dica." }

  revalidateTipScreens()
  return { ok: true }
}
