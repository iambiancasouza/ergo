import { avatarBucket } from "@/lib/avatarImage"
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
  /** Link público da foto enviada; nulo enquanto a pessoa usa o avatar padrão (o Ergo). */
  avatarUrl: string | null
}

export async function getProfile(): Promise<Profile> {
  const supabase = await createClient()
  // O RLS só devolve a linha da própria pessoa.
  const { data, error } = await supabase
    .from("profiles")
    .select("display_name, timezone, target_seconds, created_at, avatar_path")
    .maybeSingle()

  if (error) throw new Error(`Não foi possível carregar o perfil: ${error.message}`)
  const timezone = data?.timezone ?? defaults.timezone
  return {
    displayName: data?.display_name ?? null,
    timezone,
    targetSeconds: data?.target_seconds ?? defaults.targetSeconds,
    createdDay: data?.created_at ? dayKeyIn(new Date(data.created_at), timezone) : null,
    // Só monta o link (a pasta é pública), sem ir ao Storage.
    avatarUrl: data?.avatar_path ? supabase.storage.from(avatarBucket).getPublicUrl(data.avatar_path).data.publicUrl : null,
  }
}

// O e-mail fica na conta (auth), não em profiles: vem da sessão.
export async function getAccountEmail(): Promise<string | null> {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  return data?.claims.email ?? null
}

export async function getTargetSeconds(): Promise<number> {
  return (await getProfile()).targetSeconds
}
