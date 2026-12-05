import type { Tip } from "@/lib/tipSchema"

type SavedTipRow = { tipId: number; savedOn: string }

export type SavedTip = { tip: Tip; savedOn: string }

// Mantém a ordem das linhas (o banco já devolve da mais recente para a mais antiga).
// Uma dica que saiu do JSON some da lista em vez de aparecer vazia.
export function savedTipsList(rows: SavedTipRow[], tips: Tip[]): SavedTip[] {
  const tipsById = new Map(tips.map((tip) => [tip.id, tip]))
  return rows.flatMap((row) => {
    const tip = tipsById.get(row.tipId)
    return tip ? [{ tip, savedOn: row.savedOn }] : []
  })
}
