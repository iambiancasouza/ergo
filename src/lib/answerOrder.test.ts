import { describe, expect, it } from "vitest"

import { compareAnswerOrder } from "./answerOrder"

describe("compareAnswerOrder", () => {
  it("põe primeiro a resposta mais antiga, mesmo com o id maior", () => {
    const answers = [
      { questionId: "a", answeredAt: "2026-12-06T13:05:02.000000+00:00" },
      { questionId: "z", answeredAt: "2026-12-06T13:04:10.500000+00:00" },
    ]
    expect(answers.sort(compareAnswerOrder).map((answer) => answer.questionId)).toEqual(["z", "a"])
  })

  it("compara o momento, não o texto, quando o fuso aparece diferente", () => {
    const answers = [
      { questionId: "a", answeredAt: "2026-12-06T10:30:00-03:00" },
      { questionId: "b", answeredAt: "2026-12-06T13:00:00+00:00" },
    ]
    expect(answers.sort(compareAnswerOrder).map((answer) => answer.questionId)).toEqual(["b", "a"])
  })

  it("desempata pelo id quando o horário é igual", () => {
    const answeredAt = "2026-12-06T13:05:02.123+00:00"
    const answers = [
      { questionId: "c", answeredAt },
      { questionId: "b", answeredAt },
    ]
    expect(answers.sort(compareAnswerOrder).map((answer) => answer.questionId)).toEqual(["b", "c"])
  })
})
