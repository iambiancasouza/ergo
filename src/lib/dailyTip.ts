import type { Tip } from "@/lib/tipSchema"

const dayMs = 24 * 60 * 60 * 1000
const preferredStride = 37

function greatestCommonDivisor(a: number, b: number): number {
  return b === 0 ? a : greatestCommonDivisor(b, a % b)
}

// Um passo sem divisor comum com o total passa por todas as dicas antes de repetir, e um passo
// grande faz dias seguidos caírem em temas diferentes (o arquivo é agrupado por tema).
function strideFor(total: number): number {
  let stride = preferredStride
  while (greatestCommonDivisor(stride, total) !== 1) stride++
  return stride
}

// Dias desde 1970-01-01 contados em UTC só para numerar o dia do calendário, sem fuso no caminho.
function dayNumber(dayKey: string): number {
  const [year, month, day] = dayKey.split("-").map(Number)
  return Date.UTC(year, month - 1, day) / dayMs
}

// A mesma dica o dia inteiro (dayKey no fuso da pessoa); muda à meia-noite.
export function pickDailyTip(tips: Tip[], dayKey: string): Tip {
  const index = (dayNumber(dayKey) * strideFor(tips.length)) % tips.length
  return tips[index]
}
