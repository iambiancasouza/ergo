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

/** A frase em pedaços: os marcados com highlight aparecem em destaque. */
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
  dailyDone: boolean
  /** O card do treino do dia aparece (há questões para montar o treino). */
  dailyAvailable: boolean
  /** Dias seguidos com treino, contando a partir de hoje ou de ontem (0 = não treinou ontem nem hoje). */
  streak: number
  reviewCount: number
  /** Tema mais fraco, só quando ele é de fato o foco das novas (mesma regra da legenda do treino do dia). */
  focusTopicName: string | null
}

/**
 * O que o Ergo diz no Início para quem já viu a apresentação. A primeira regra que valer ganha.
 * Sem o número de dias: ele fica ao lado da chama.
 */
export function pickErgoTip({
  totalAnswered,
  trainedToday,
  answeredToday,
  dailyInProgress,
  dailyDone,
  dailyAvailable,
  streak,
  reviewCount,
  focusTopicName,
}: TipInput): ErgoTip {
  // Treino por tema ou revisão também contam para a sequência, mas não são o treino do dia do card.
  if (trainedToday && !dailyDone) {
    const streakText = streak > 1 ? "manteve sua sequência" : "começou sua sequência"
    const invite = dailyAvailable ? " Que tal fazer também o treino do dia?" : ""
    return {
      expression: "comemorando",
      parts: [{ text: `Legal, você concluiu um treino hoje e ${streakText}.${invite}` }],
    }
  }

  if (trainedToday) {
    const streakText = streak > 1 ? "Sua sequência está garantida." : "Sua sequência começou."
    return { expression: "comemorando", parts: [{ text: `Treino de hoje feito! ${streakText}` }] }
  }

  if (answeredToday) {
    const opening = dailyInProgress
      ? "Você começou o treino do dia. Continue de onde parou ou faça outro para "
      : "Você começou um treino hoje. Termine um para "
    // Sem sequência não há o que manter: a sequência só conta treinos concluídos.
    const goal = streak === 0 ? "começar sua sequência." : "manter sua sequência."
    return { expression: "pensando", parts: [{ text: `${opening}${goal}` }] }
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
    return { expression: "acenando", parts: [{ text: `Oi de novo! Hoje ${errors}, bora?` }] }
  }

  if (focusTopicName) {
    return { expression: "focado", parts: [{ text: `Hoje o foco é ${focusTopicName}, seu tema mais fraco.` }] }
  }

  return { expression: "acenando", parts: [{ text: "Oi de novo! Sua sequência está esperando o treino de hoje." }] }
}
