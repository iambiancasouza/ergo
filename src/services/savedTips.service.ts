import { type SavedTip, savedTipsList } from "@/lib/savedTips"
import { createClient } from "@/lib/supabase/server"
import { dailyTips } from "@/lib/tipsContent"

// O RLS só devolve as linhas da própria pessoa.
export async function getSavedTips(): Promise<SavedTip[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("saved_tips")
    .select("tip_id, saved_on")
    .order("saved_at", { ascending: false })

  if (error) throw new Error(`Não foi possível carregar as dicas salvas: ${error.message}`)
  return savedTipsList(
    data.map((row) => ({ tipId: row.tip_id, savedOn: row.saved_on })),
    dailyTips,
  )
}

export async function isTipSaved(tipId: number): Promise<boolean> {
  const supabase = await createClient()
  const { data, error } = await supabase.from("saved_tips").select("tip_id").eq("tip_id", tipId).maybeSingle()

  if (error) throw new Error(`Não foi possível ver se a dica está salva: ${error.message}`)
  return data !== null
}
