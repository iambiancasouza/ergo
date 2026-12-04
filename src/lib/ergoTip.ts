// As expressões do Ergo: cada uma é um arquivo em public/ergoAvatar/<expressão>.svg.
export type ErgoExpression =
  | "acenando"
  | "comemorando"
  | "confuso"
  | "desanimado"
  | "dormindo"
  | "focado"
  | "pensando"
  | "surpreso"

/** A frase em pedaços: os marcados com highlight aparecem em destaque (os dias da sequência). */
type TipPart = { text: string; highlight?: boolean }

export type ErgoTip = {
  expression: ErgoExpression
  parts: TipPart[]
}

type TipInput = {
  totalAnswered: number
  /** Concluiu pelo menos um treino hoje. */
  trainedToday: boolean
  /** Respondeu alguma questão hoje, mesmo sem concluir. */
  answeredToday: boolean
  dailyInProgress: boolean
  /** Dias seguidos com treino, contando a partir de hoje ou de ontem (0 = não treinou ontem nem hoje). */
  streak: number
  reviewCount: number
  /** Tema mais fraco, só quando ele é de fato o foco das novas (mesma regra da legenda do treino do dia). */
  focusTopicName: string | null
}

function streakPart(streak: number): TipPart {
  return { text: streak === 1 ? "1 dia seguido" : `${streak} dias seguidos`, highlight: true }
}

/** O que o Ergo diz no Início para quem já viu a apresentação. A primeira regra que valer ganha. */
export function pickErgoTip({
  totalAnswered,
  trainedToday,
  answeredToday,
  dailyInProgress,
  streak,
  reviewCount,
  focusTopicName,
}: TipInput): ErgoTip {
  if (trainedToday) {
    return {
      expression: "comemorando",
      parts:
        streak > 1
          ? [{ text: "Treino de hoje feito! São " }, streakPart(streak), { text: "." }]
          : [{ text: "Treino de hoje feito! Sua sequência começou: " }, { text: "1 dia", highlight: true }, { text: "." }],
    }
  }

  if (answeredToday) {
    const opening = dailyInProgress
      ? "Você começou o treino do dia. Continue de onde parou ou faça outro para "
      : "Você começou um treino hoje. Termine um para "
    // Sem sequência não há o que manter: a sequência só conta treinos concluídos.
    if (streak === 0) {
      return { expression: "pensando", parts: [{ text: `${opening}começar sua sequência.` }] }
    }
    return {
      expression: "pensando",
      parts:
        streak > 1
          ? [{ text: `${opening}manter os ` }, streakPart(streak), { text: "." }]
          : [{ text: `${opening}manter a constância.` }],
    }
  }

  if (totalAnswered === 0) {
    return { expression: "acenando", parts: [{ text: "Seu primeiro treino já está montado. Bora começar?" }] }
  }

  // Sem treino ontem nem hoje: pelo menos 2 dias parado.
  if (streak === 0) {
    return { expression: "dormindo", parts: [{ text: "Zzz… faz um tempinho. Me acorda com uma questão?" }] }
  }

  // Daqui em diante, treinou ontem e ainda não hoje: a sequência está esperando.
  if (reviewCount > 0) {
    const errors = reviewCount === 1 ? "1 erro seu volta" : `${reviewCount} erros seus voltam`
    return {
      expression: "acenando",
      parts: [{ text: "Oi de novo! " }, streakPart(streak), { text: ` até aqui. Hoje ${errors}, bora?` }],
    }
  }

  if (focusTopicName) {
    return {
      expression: "focado",
      parts: [streakPart(streak), { text: `! Hoje o foco é ${focusTopicName}, seu tema mais fraco.` }],
    }
  }

  return {
    expression: "acenando",
    parts: [{ text: "Oi de novo! " }, streakPart(streak), { text: " até aqui. Bora manter?" }],
  }
}
