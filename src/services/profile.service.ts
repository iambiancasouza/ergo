import { dayKeyIn } from "@/lib/dayKey"
import { createClient } from "@/lib/supabase/server"

// Os mesmos padrões do banco (profiles.timezone e profiles.target_seconds).
const defaults = { timezone: "America/Sao_Paulo", targetSeconds: 90 }

type Profile = {
  displayName: string | null
  timezone: string
  targetSeconds: number
  /** Dia (yyyy-MM-dd, no fuso da pessoa) em que a conta foi criada. */
  createdDay: string | null
}

export async function getProfile(): Promise<Profile> {
  const supabase = await createClient()
  // O RLS só devolve a linha da própria pessoa.
  const { data, error } = await supabase
    .from("profiles")
    .select("display_name, timezone, target_seconds, created_at")
    .maybeSingle()

  if (error) throw new Error(`Não foi possível carregar o perfil: ${error.message}`)
  const timezone = data?.timezone ?? defaults.timezone
  return {
    displayName: data?.display_name ?? null,
    timezone,
    targetSeconds: data?.target_seconds ?? defaults.targetSeconds,
    createdDay: data?.created_at ? dayKeyIn(new Date(data.created_at), timezone) : null,
  }
}

export async function getTargetSeconds(): Promise<number> {
  return (await getProfile()).targetSeconds
}
