import { describe, expect, it } from "vitest"

import { completedDaily, dailyProgress, type DailyAttempt, type DailySessionRow } from "./dailyProgress"

const today = "2026-11-30"

function attempt(questionId: string, isCorrect: boolean, minute: number, timeMs = 30_000): DailyAttempt {
  return { questionId, isCorrect, timeMs, answeredAt: `2026-11-30T10:${String(minute).padStart(2, "0")}:00Z`, difficulty: 1 }
}

function session(overrides: Partial<DailySessionRow>): DailySessionRow {
  return { id: "s1", startedDay: today, finished: false, attempts: [attempt("q1", true, 1)], ...overrides }
}

describe("dailyProgress", () => {
  it("sem sessão: não começado", () => {
    expect(dailyProgress(null, today)).toEqual({ status: "notStarted" })
  })

  it("sessão de ontem pela metade: não começado", () => {
    expect(dailyProgress(session({ startedDay: "2026-11-29" }), today)).toEqual({ status: "notStarted" })
  })

  it("sessão sem nenhuma resposta salva: não começado", () => {
    expect(dailyProgress(session({ attempts: [] }), today)).toEqual({ status: "notStarted" })
  })

  it("sessão de hoje sem fim: em andamento, com as respostas na ordem em que foram dadas", () => {
    const progress = dailyProgress(session({ attempts: [attempt("q2", false, 5), attempt("q1", true, 1)] }), today)

    expect(progress.status).toBe("inProgress")
    expect(progress.status === "inProgress" && progress.answered.map((a) => a.questionId)).toEqual(["q1", "q2"])
  })

  it("sessão de hoje encerrada: feito, com acertos e tempo médio", () => {
    const attempts = [attempt("q3", true, 9, 20_000), attempt("q1", true, 1, 40_000), attempt("q2", false, 5, 30_000)]

    expect(dailyProgress(session({ finished: true, attempts }), today)).toEqual({
      status: "done",
      sessionId: "s1",
      results: [true, false, true],
      correct: 2,
      averageMs: 30_000,
    })
  })
})

describe("completedDaily", () => {
  it("encerra mesmo sem finished_at (quando não sobrou questão para responder)", () => {
    expect(completedDaily(session({})).status).toBe("done")
  })
})
