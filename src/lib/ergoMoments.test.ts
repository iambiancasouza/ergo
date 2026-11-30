import { describe, expect, it } from "vitest"

import { explanationExpression, overTargetTip, resultErgoTip } from "./ergoMoments"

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
