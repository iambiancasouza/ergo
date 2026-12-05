import { z } from "zod"

import { formatDuration } from "@/lib/formatDuration"

/** As metas que o Perfil oferece, em segundos. */
const targetOptions = [45, 60, 90, 120, 180] as const

export const targetSecondsSchema = z
  .int()
  .refine((seconds) => targetOptions.some((option) => option === seconds), "Escolha uma das metas.")

type TargetOption = {
  seconds: number
  /** Como no cronômetro: "1:30". */
  label: string
  /** Para o leitor de tela, que leria "1:30" como horário: "1 minuto e 30 segundos". */
  spoken: string
}

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`
}

export function spokenDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const parts = []
  if (minutes > 0) parts.push(plural(minutes, "minuto", "minutos"))
  if (seconds > 0 || minutes === 0) parts.push(plural(seconds, "segundo", "segundos"))
  return parts.join(" e ")
}

// Uma meta salva fora da lista (de antes dela, ou mudada no banco) entra como opção, para não sumir.
export function targetChoices(current: number): TargetOption[] {
  const seconds = targetOptions.some((option) => option === current) ? [...targetOptions] : [...targetOptions, current]
  return seconds.sort((a, b) => a - b).map((value) => ({ seconds: value, label: formatDuration(value * 1000), spoken: spokenDuration(value) }))
}

// Minutos estimados de um treino: no mínimo 1, para nunca mostrar "0 min".
export function estimatedMinutes(questionCount: number, targetSeconds: number): number {
  return Math.max(1, Math.round((questionCount * targetSeconds) / 60))
}
