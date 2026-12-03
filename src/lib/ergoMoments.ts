import type { ErgoExpression, ErgoTip } from "@/lib/ergoTip"
import { formatDuration } from "@/lib/formatDuration"

/** Na Questão, quando o cronômetro passa da meta antes de confirmar. */
export function overTargetTip(targetSeconds: number): ErgoTip {
  return {
    expression: "focado",
    parts: [{ text: `Passou de ${formatDuration(targetSeconds * 1000)}. Se travou, fica com a mais provável e segue.` }],
  }
}

/** Ao lado do "Acertou!" / "Não foi dessa vez" da explicação. */
export function explanationExpression(isCorrect: boolean): ErgoExpression {
  return isCorrect ? "pensando" : "confuso"
}

type FocusTopic = {
  name: string
  /** null com menos de 5 respostas no tema; averageMs é null junto. */
  accuracy: number | null
  averageMs: number | null
}

/** No Placar, sobre o tema mais fraco. */
export function focusErgoTip(topic: FocusTopic, targetSeconds: number): ErgoTip {
  const name = { text: topic.name, highlight: true }

  if (topic.accuracy === null || topic.averageMs === null) {
    return {
      expression: "focado",
      parts: [{ text: "Ainda não tenho respostas suficientes em " }, name, { text: " para medir. Bora começar por ele?" }],
    }
  }

  if (topic.averageMs > targetSeconds * 1000) {
    return {
      expression: "focado",
      parts: [
        { text: "Seu foco agora é " },
        name,
        { text: `: ${topic.accuracy}% de acerto e ${formatDuration(topic.averageMs)} por questão, acima da meta.` },
      ],
    }
  }

  return {
    expression: "focado",
    parts: [{ text: "Seu foco agora é " }, name, { text: `, com ${topic.accuracy}% de acerto. Bora treinar?` }],
  }
}

/** No Perfil, enquanto a página não tem os ajustes. */
export const profileInProgressTip: ErgoTip = {
  expression: "pensando",
  parts: [
    { text: "Esta página ainda está em desenvolvimento." },
  ],
}

/** No Resultado, pela % de acerto: as mesmas faixas do título (resultHeadline). */
export function resultErgoTip(percent: number): ErgoTip {
  if (percent === 100) return { expression: "surpreso", parts: [{ text: "Todas certas! Nem eu esperava tanto." }] }
  if (percent >= 70) return { expression: "comemorando", parts: [{ text: "Mandou bem! Amanhã tem mais." }] }
  if (percent >= 40) {
    return { expression: "pensando", parts: [{ text: "Tá no caminho. Revisar os erros agora ajuda a fixar." }] }
  }
  return { expression: "desanimado", parts: [{ text: "Dia difícil, acontece. Revisar os erros ajuda muito." }] }
}
