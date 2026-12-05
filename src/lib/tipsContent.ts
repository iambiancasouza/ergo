import dailyTipsJson from "@content/tips/dailyTips.json"
import { tipsFileSchema } from "@/lib/tipSchema"

// Validado ao carregar: um JSON quebrado derruba o build em vez de mostrar um card vazio.
export const dailyTips = tipsFileSchema.parse(dailyTipsJson).dicas

const knownTipIds = new Set(dailyTips.map((tip) => tip.id))

export function isKnownTipId(tipId: number): boolean {
  return knownTipIds.has(tipId)
}
