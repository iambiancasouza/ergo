import { describe, expect, it } from "vitest"

import dailyTipsJson from "@content/tips/dailyTips.json"
import { addDays } from "@/lib/dayKey"
import { tipsFileSchema } from "@/lib/tipSchema"

import { pickDailyTip } from "./dailyTip"

const tips = tipsFileSchema.parse(dailyTipsJson).dicas

function tipsFor(firstDay: string, days: number) {
  return Array.from({ length: days }, (_, offset) => pickDailyTip(tips, addDays(firstDay, offset)))
}

describe("tipsFileSchema", () => {
  it("aceita o arquivo de dicas", () => {
    expect(tips.length).toBeGreaterThan(0)
  })

  it("recusa total diferente da quantidade de dicas", () => {
    const file = { titulo: "x", total: 2, dicas: [{ id: 1, tema: "A", dica: "B" }] }
    expect(tipsFileSchema.safeParse(file).success).toBe(false)
  })

  it("recusa ids repetidos", () => {
    const tip = { id: 1, tema: "A", dica: "B" }
    expect(tipsFileSchema.safeParse({ titulo: "x", total: 2, dicas: [tip, tip] }).success).toBe(false)
  })
})

describe("pickDailyTip", () => {
  it("devolve a mesma dica no mesmo dia", () => {
    expect(pickDailyTip(tips, "2026-12-05")).toBe(pickDailyTip(tips, "2026-12-05"))
  })

  it("passa por todas as dicas antes de repetir, inclusive na virada do ano", () => {
    const ids = tipsFor("2026-12-20", tips.length).map((tip) => tip.id)
    expect(new Set(ids).size).toBe(tips.length)
  })

  it("não repete o tema em dois dias seguidos", () => {
    const sequence = tipsFor("2026-12-05", tips.length)
    sequence.slice(1).forEach((tip, index) => expect(tip.tema).not.toBe(sequence[index].tema))
  })

  it("funciona com um total que divide o passo preferido", () => {
    const fewTips = Array.from({ length: 37 }, (_, index) => ({ id: index + 1, tema: "A", dica: "B" }))
    const ids = Array.from({ length: 37 }, (_, offset) => pickDailyTip(fewTips, addDays("2026-01-01", offset)).id)
    expect(new Set(ids).size).toBe(37)
  })
})
