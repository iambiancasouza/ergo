import { describe, expect, it } from "vitest"

import { estimatedMinutes, spokenDuration, targetChoices, targetSecondsSchema } from "./targetTime"

describe("targetChoices", () => {
  it("mostra as cinco metas no formato do cronômetro", () => {
    expect(targetChoices(90).map((choice) => choice.label)).toEqual(["0:45", "1:00", "1:30", "2:00", "3:00"])
  })

  it("inclui, na ordem, uma meta salva que não está na lista", () => {
    expect(targetChoices(150).map((choice) => choice.seconds)).toEqual([45, 60, 90, 120, 150, 180])
  })
})

describe("targetSecondsSchema", () => {
  it("aceita só as metas da lista", () => {
    expect(targetSecondsSchema.safeParse(120).success).toBe(true)
    expect(targetSecondsSchema.safeParse(150).success).toBe(false)
    expect(targetSecondsSchema.safeParse(90.5).success).toBe(false)
    expect(targetSecondsSchema.safeParse("90").success).toBe(false)
  })
})

describe("estimatedMinutes", () => {
  it("arredonda para o minuto mais próximo", () => {
    expect(estimatedMinutes(10, 90)).toBe(15)
    expect(estimatedMinutes(10, 45)).toBe(8)
  })

  it("nunca dá menos de 1 minuto", () => {
    expect(estimatedMinutes(1, 10)).toBe(1)
    expect(estimatedMinutes(0, 90)).toBe(1)
  })
})

describe("spokenDuration", () => {
  it.each([
    [45, "45 segundos"],
    [60, "1 minuto"],
    [90, "1 minuto e 30 segundos"],
    [121, "2 minutos e 1 segundo"],
    [0, "0 segundos"],
  ])("%i s → %s", (seconds, expected) => {
    expect(spokenDuration(seconds)).toBe(expected)
  })
})
