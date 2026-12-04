import { describe, expect, it } from "vitest"

import { pickErgoTip, type ErgoTip } from "./ergoTip"

const base = {
  totalAnswered: 40,
  trainedToday: false,
  answeredToday: false,
  dailyInProgress: false,
  streak: 3,
  reviewCount: 0,
  focusTopicName: null,
}

function tipText(tip: ErgoTip) {
  return tip.parts.map((part) => part.text).join("")
}

function highlighted(tip: ErgoTip) {
  return tip.parts.filter((part) => part.highlight).map((part) => part.text)
}

describe("pickErgoTip", () => {
  it("comemora quem já treinou hoje, com os dias em destaque", () => {
    const tip = pickErgoTip({ ...base, trainedToday: true, streak: 4, reviewCount: 2 })
    expect(tip.expression).toBe("comemorando")
    expect(tipText(tip)).toBe("Treino de hoje feito! São 4 dias seguidos.")
    expect(highlighted(tip)).toEqual(["4 dias seguidos"])
  })

  it("no primeiro dia da sequência, fala que ela começou", () => {
    const tip = pickErgoTip({ ...base, trainedToday: true, streak: 1 })
    expect(tipText(tip)).toBe("Treino de hoje feito! Sua sequência começou: 1 dia.")
    expect(highlighted(tip)).toEqual(["1 dia"])
  })

  it("comemora quem concluiu um treino, mesmo com o treino do dia pela metade", () => {
    const tip = pickErgoTip({ ...base, trainedToday: true, answeredToday: true, dailyInProgress: true })
    expect(tip.expression).toBe("comemorando")
  })

  it("com o treino do dia pela metade, chama para continuar e lembra dos dias", () => {
    const tip = pickErgoTip({ ...base, answeredToday: true, dailyInProgress: true })
    expect(tip.expression).toBe("pensando")
    expect(tipText(tip)).toBe(
      "Você começou o treino do dia. Continue de onde parou ou faça outro para manter os 3 dias seguidos.",
    )
    expect(highlighted(tip)).toEqual(["3 dias seguidos"])
  })

  it("com outro treino largado no meio, pede para terminar um", () => {
    const tip = pickErgoTip({ ...base, answeredToday: true })
    expect(tip.expression).toBe("pensando")
    expect(tipText(tip)).toBe("Você começou um treino hoje. Termine um para manter os 3 dias seguidos.")
  })

  it("com 1 dia seguido, fala de constância em vez de dias", () => {
    const tip = pickErgoTip({ ...base, answeredToday: true, dailyInProgress: true, streak: 1 })
    expect(tipText(tip)).toBe(
      "Você começou o treino do dia. Continue de onde parou ou faça outro para manter a constância.",
    )
    expect(highlighted(tip)).toEqual([])
  })

  it("sem sequência, chama para começar uma em vez de manter", () => {
    const daily = pickErgoTip({ ...base, answeredToday: true, dailyInProgress: true, streak: 0 })
    expect(daily.expression).toBe("pensando")
    expect(tipText(daily)).toBe(
      "Você começou o treino do dia. Continue de onde parou ou faça outro para começar sua sequência.",
    )
    expect(highlighted(daily)).toEqual([])

    const other = pickErgoTip({ ...base, answeredToday: true, streak: 0, totalAnswered: 3 })
    expect(tipText(other)).toBe("Você começou um treino hoje. Termine um para começar sua sequência.")
  })

  it("convida para o primeiro treino quem nunca respondeu", () => {
    const tip = pickErgoTip({ ...base, totalAnswered: 0, streak: 0 })
    expect(tip.expression).toBe("acenando")
    expect(tipText(tip)).toBe("Seu primeiro treino já está montado. Bora começar?")
  })

  it("dorme quando a pessoa não treinou ontem nem hoje, mesmo com revisões, e não fala de dias", () => {
    const tip = pickErgoTip({ ...base, streak: 0, reviewCount: 3 })
    expect(tip.expression).toBe("dormindo")
    expect(highlighted(tip)).toEqual([])
  })

  it("avisa das revisões com a sequência, no singular e no plural", () => {
    expect(tipText(pickErgoTip({ ...base, reviewCount: 1 }))).toBe("Oi de novo! 3 dias seguidos até aqui. Hoje 1 erro seu volta, bora?")
    expect(tipText(pickErgoTip({ ...base, streak: 1, reviewCount: 3 }))).toBe(
      "Oi de novo! 1 dia seguido até aqui. Hoje 3 erros seus voltam, bora?",
    )
  })

  it("sem revisões, fala do tema mais fraco", () => {
    const tip = pickErgoTip({ ...base, focusTopicName: "Porcentagem" })
    expect(tip.expression).toBe("focado")
    expect(tipText(tip)).toBe("3 dias seguidos! Hoje o foco é Porcentagem, seu tema mais fraco.")
  })

  it("sem nada especial, cumprimenta e lembra da sequência", () => {
    const tip = pickErgoTip(base)
    expect(tip.expression).toBe("acenando")
    expect(tipText(tip)).toBe("Oi de novo! 3 dias seguidos até aqui. Bora manter?")
    expect(highlighted(tip)).toEqual(["3 dias seguidos"])
  })
})
