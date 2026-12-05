import { describe, expect, it } from "vitest"

import type { Tip } from "@/lib/tipSchema"
import { isKnownTipId } from "@/lib/tipsContent"

import { savedTipsList } from "./savedTips"

const tips: Tip[] = [
  { id: 1, tema: "Conectivos", dica: "Primeira" },
  { id: 2, tema: "Negação", dica: "Segunda" },
  { id: 3, tema: "Tabela-verdade", dica: "Terceira" },
]

describe("savedTipsList", () => {
  it("junta cada linha com a dica e mantém a ordem das linhas", () => {
    const rows = [
      { tipId: 3, savedOn: "2026-12-05" },
      { tipId: 1, savedOn: "2026-12-01" },
    ]
    expect(savedTipsList(rows, tips)).toEqual([
      { tip: tips[2], savedOn: "2026-12-05" },
      { tip: tips[0], savedOn: "2026-12-01" },
    ])
  })

  it("ignora uma dica salva que não existe mais no arquivo", () => {
    const rows = [
      { tipId: 99, savedOn: "2026-12-05" },
      { tipId: 2, savedOn: "2026-12-04" },
    ]
    expect(savedTipsList(rows, tips)).toEqual([{ tip: tips[1], savedOn: "2026-12-04" }])
  })

  it("devolve lista vazia sem nada salvo", () => {
    expect(savedTipsList([], tips)).toEqual([])
  })
})

describe("isKnownTipId", () => {
  it("aceita um id do arquivo de dicas e recusa um que não está nele", () => {
    expect(isKnownTipId(1)).toBe(true)
    expect(isKnownTipId(0)).toBe(false)
    expect(isKnownTipId(100_000)).toBe(false)
  })
})
