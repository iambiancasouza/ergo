import { describe, expect, it } from "vitest"

import { pickErgoTip, type ErgoTip } from "./ergoTip"

const base = {
  totalAnswered: 40,
  trainedToday: false,
  answeredToday: false,
  dailyInProgress: false,
  dailyDone: false,
  dailyAvailable: true,
  streak: 3,
  reviewCount: 0,
  focusTopicName: null,
}

function tipText(tip: ErgoTip) {
  return tip.parts.map((part) => part.text).join("")
}

describe("pickErgoTip", () => {
  it("comemora quem fez o treino do dia", () => {
    const tip = pickErgoTip({ ...base, trainedToday: true, dailyDone: true, streak: 4, reviewCount: 2 })
    expect(tip.expression).toBe("comemorando")
    expect(tipText(tip)).toBe("Treino de hoje feito! Sua sequência está garantida.")
  })

  it("no primeiro dia da sequência, fala que ela começou", () => {
    const tip = pickErgoTip({ ...base, trainedToday: true, dailyDone: true, streak: 1 })
    expect(tipText(tip)).toBe("Treino de hoje feito! Sua sequência começou.")
  })

  it("com outro treino concluído e o do dia por fazer, não diz que o treino de hoje foi feito", () => {
    const tip = pickErgoTip({ ...base, trainedToday: true, streak: 7 })
    expect(tip.expression).toBe("comemorando")
    expect(tipText(tip)).toBe(
      "Legal, você concluiu um treino hoje e manteve sua sequência. Que tal fazer também o treino do dia?",
    )
  })

  it("com outro treino concluído no primeiro dia, fala que a sequência começou", () => {
    const tip = pickErgoTip({ ...base, trainedToday: true, streak: 1 })
    expect(tipText(tip)).toBe(
      "Legal, você concluiu um treino hoje e começou sua sequência. Que tal fazer também o treino do dia?",
    )
  })

  it("sem treino do dia para montar, não convida para ele", () => {
    const tip = pickErgoTip({ ...base, trainedToday: true, dailyAvailable: false, streak: 7 })
    expect(tipText(tip)).toBe("Legal, você concluiu um treino hoje e manteve sua sequência.")
  })

  it("comemora quem concluiu um treino, mesmo com o treino do dia pela metade", () => {
    const tip = pickErgoTip({ ...base, trainedToday: true, answeredToday: true, dailyInProgress: true })
    expect(tip.expression).toBe("comemorando")
  })

  it("com o treino do dia pela metade, chama para continuar", () => {
    const tip = pickErgoTip({ ...base, answeredToday: true, dailyInProgress: true })
    expect(tip.expression).toBe("pensando")
    expect(tipText(tip)).toBe(
      "Você começou o treino do dia. Continue de onde parou ou faça outro para manter sua sequência.",
    )
  })

  it("com outro treino largado no meio, pede para terminar um", () => {
    const tip = pickErgoTip({ ...base, answeredToday: true })
    expect(tip.expression).toBe("pensando")
    expect(tipText(tip)).toBe("Você começou um treino hoje. Termine um para manter sua sequência.")
  })

  it("sem sequência, chama para começar uma em vez de manter", () => {
    const daily = pickErgoTip({ ...base, answeredToday: true, dailyInProgress: true, streak: 0 })
    expect(daily.expression).toBe("pensando")
    expect(tipText(daily)).toBe(
      "Você começou o treino do dia. Continue de onde parou ou faça outro para começar sua sequência.",
    )

    const other = pickErgoTip({ ...base, answeredToday: true, streak: 0, totalAnswered: 3 })
    expect(tipText(other)).toBe("Você começou um treino hoje. Termine um para começar sua sequência.")
  })

  it("convida para o primeiro treino quem nunca respondeu", () => {
    const tip = pickErgoTip({ ...base, totalAnswered: 0, streak: 0 })
    expect(tip.expression).toBe("acenando")
    expect(tipText(tip)).toBe("Seu primeiro treino já está montado. Bora começar?")
  })

  it("dorme quando a pessoa não treinou ontem nem hoje, mesmo com revisões", () => {
    const tip = pickErgoTip({ ...base, streak: 0, reviewCount: 3 })
    expect(tip.expression).toBe("dormindo")
  })

  it("avisa das revisões, no singular e no plural", () => {
    expect(tipText(pickErgoTip({ ...base, reviewCount: 1 }))).toBe("Oi de novo! Hoje 1 erro seu volta, bora?")
    expect(tipText(pickErgoTip({ ...base, reviewCount: 3 }))).toBe("Oi de novo! Hoje 3 erros seus voltam, bora?")
  })

  it("sem revisões, fala do tema mais fraco", () => {
    const tip = pickErgoTip({ ...base, focusTopicName: "Porcentagem" })
    expect(tip.expression).toBe("focado")
    expect(tipText(tip)).toBe("Hoje o foco é Porcentagem, seu tema mais fraco.")
  })

  it("sem nada especial, lembra que a sequência espera o treino de hoje", () => {
    const tip = pickErgoTip(base)
    expect(tip.expression).toBe("acenando")
    expect(tipText(tip)).toBe("Oi de novo! Sua sequência está esperando o treino de hoje.")
  })

  it("nunca fala o número de dias, que fica ao lado da chama", () => {
    const tips = [
      pickErgoTip({ ...base, trainedToday: true, dailyDone: true, streak: 12 }),
      pickErgoTip({ ...base, trainedToday: true, streak: 12 }),
      pickErgoTip({ ...base, answeredToday: true, streak: 12 }),
      pickErgoTip({ ...base, streak: 12, reviewCount: 2 }),
      pickErgoTip({ ...base, streak: 12, focusTopicName: "Porcentagem" }),
      pickErgoTip({ ...base, streak: 12 }),
    ]
    for (const tip of tips) {
      expect(tipText(tip)).not.toContain("12")
      expect(tip.parts.some((part) => part.highlight)).toBe(false)
    }
  })
})
