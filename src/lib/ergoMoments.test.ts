import { describe, expect, it } from "vitest"

import { explanationExpression, focusErgoTip, overTargetTip, resultErgoTip } from "./ergoMoments"

describe("focusErgoTip", () => {
  const name = { text: "Associação lógica", highlight: true }

  it("sem respostas suficientes, convida a começar pelo tema", () => {
    expect(focusErgoTip({ name: "Associação lógica", accuracy: null, averageMs: null }, 90)).toEqual({
      expression: "focado",
      parts: [{ text: "Ainda não tenho respostas suficientes em " }, name, { text: " para medir. Bora começar por ele?" }],
    })
  })

  it("acima da meta, fala do tempo médio", () => {
    expect(focusErgoTip({ name: "Associação lógica", accuracy: 45, averageMs: 130_000 }, 90).parts).toEqual([
      { text: "Seu foco agora é " },
      name,
      { text: ": 45% de acerto e 2:10 por questão, acima da meta." },
    ])
  })

  it("na meta ou abaixo, fala só do acerto", () => {
    const expected = [{ text: "Seu foco agora é " }, name, { text: ", com 45% de acerto. Bora treinar?" }]
    expect(focusErgoTip({ name: "Associação lógica", accuracy: 45, averageMs: 90_000 }, 90).parts).toEqual(expected)
    expect(focusErgoTip({ name: "Associação lógica", accuracy: 45, averageMs: 60_000 }, 90).parts).toEqual(expected)
  })
})

describe("overTargetTip", () => {
  it("fala da meta no formato do cronômetro", () => {
    expect(overTargetTip(90)).toEqual({
      expression: "focado",
      parts: [{ text: "Passou de 1:30. Se travou, fica com a mais provável e segue." }],
    })
  })
})

describe("explanationExpression", () => {
  it("pensando quando acerta, confuso quando erra", () => {
    expect(explanationExpression(true)).toBe("pensando")
    expect(explanationExpression(false)).toBe("confuso")
  })
})

describe("resultErgoTip", () => {
  it("usa as mesmas faixas do título do resultado", () => {
    expect(resultErgoTip(100).expression).toBe("surpreso")
    expect(resultErgoTip(99).expression).toBe("comemorando")
    expect(resultErgoTip(70).expression).toBe("comemorando")
    expect(resultErgoTip(69).expression).toBe("pensando")
    expect(resultErgoTip(40).expression).toBe("pensando")
    expect(resultErgoTip(39).expression).toBe("desanimado")
    expect(resultErgoTip(0).expression).toBe("desanimado")
  })

  it("cada faixa tem a sua fala", () => {
    expect(resultErgoTip(100).parts[0].text).toBe("Todas certas! Nem eu esperava tanto.")
    expect(resultErgoTip(80).parts[0].text).toBe("Mandou bem! Amanhã tem mais.")
    expect(resultErgoTip(50).parts[0].text).toBe("Tá no caminho. Revisar os erros agora ajuda a fixar.")
    expect(resultErgoTip(10).parts[0].text).toBe("Dia difícil, acontece. Revisar os erros ajuda muito.")
  })
})
