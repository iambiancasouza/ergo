import { describe, expect, it } from "vitest"

import { weekStrip } from "./weekStrip"

function states(strip: ReturnType<typeof weekStrip>) {
  return strip.days.map((day) => day.state)
}

describe("weekStrip", () => {
  it("monta a semana de segunda a domingo, com hoje no lugar certo", () => {
    // 2026-12-04 é sexta.
    const strip = weekStrip("2026-12-04", new Set(), null)
    expect(strip.days.map((day) => day.dayKey)).toEqual([
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
    ])
    expect(strip.days.map((day) => day.letter)).toEqual(["S", "T", "Q", "Q", "S", "S", "D"])
    expect(strip.days.map((day) => day.isToday)).toEqual([false, false, false, false, true, false, false])
  })

  it("no domingo, a semana é a que começou na segunda anterior", () => {
    const strip = weekStrip("2026-12-06", new Set(), null)
    expect(strip.days[0].dayKey).toBe("2026-11-30")
    expect(strip.days[6].isToday).toBe(true)
  })

  it("na segunda, hoje é o primeiro dia", () => {
    const strip = weekStrip("2026-11-30", new Set(), null)
    expect(strip.days[0]).toMatchObject({ dayKey: "2026-11-30", isToday: true, state: "today" })
  })

  it("marca treinos, faltas, hoje e os dias que ainda vêm", () => {
    const trained = new Set(["2026-12-01", "2026-12-02", "2026-12-03"])
    const strip = weekStrip("2026-12-04", trained, "2026-11-01")
    expect(states(strip)).toEqual(["missed", "done", "done", "done", "today", "empty", "empty"])
    expect(strip.trainedCount).toBe(3)
  })

  it("com treino hoje, hoje conta como feito", () => {
    const strip = weekStrip("2026-12-04", new Set(["2026-12-04"]), "2026-11-01")
    expect(strip.days[4]).toMatchObject({ isToday: true, state: "done" })
    expect(strip.trainedCount).toBe(1)
  })

  it("não marca falta nos dias antes da conta existir", () => {
    const strip = weekStrip("2026-12-04", new Set(), "2026-12-04")
    expect(states(strip)).toEqual(["empty", "empty", "empty", "empty", "today", "empty", "empty"])
    expect(strip.trainedCount).toBe(0)

    const fromWednesday = weekStrip("2026-12-04", new Set(), "2026-12-02")
    expect(states(fromWednesday)).toEqual(["empty", "empty", "missed", "missed", "today", "empty", "empty"])
  })

  it("ignora treinos de outras semanas", () => {
    const strip = weekStrip("2026-12-04", new Set(["2026-11-29", "2026-12-07"]), null)
    expect(strip.trainedCount).toBe(0)
  })

  it("atravessa a virada do ano", () => {
    // 2027-01-01 é sexta: a semana começa na segunda, 28 de dezembro.
    const strip = weekStrip("2027-01-01", new Set(["2026-12-31"]), null)
    expect(strip.days[0].dayKey).toBe("2026-12-28")
    expect(strip.days[6].dayKey).toBe("2027-01-03")
    expect(states(strip)).toEqual(["missed", "missed", "missed", "done", "today", "empty", "empty"])
  })
})
