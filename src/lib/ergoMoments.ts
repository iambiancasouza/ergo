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

/** No Resultado, pela % de acerto: as mesmas faixas do título (resultHeadline). */
export function resultErgoTip(percent: number): ErgoTip {
  if (percent === 100) return { expression: "surpreso", parts: [{ text: "Todas certas! Nem eu esperava tanto." }] }
  if (percent >= 70) return { expression: "comemorando", parts: [{ text: "Mandou bem! Amanhã tem mais." }] }
  if (percent >= 40) {
    return { expression: "pensando", parts: [{ text: "Tá no caminho. Revisar os erros agora ajuda a fixar." }] }
  }
  return { expression: "desanimado", parts: [{ text: "Dia difícil, acontece. Revisar os erros ajuda muito." }] }
}
