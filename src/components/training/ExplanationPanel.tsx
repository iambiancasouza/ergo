import type { Ref } from "react"

import { ErgoAvatar } from "@/components/ui/ErgoAvatar"
import { explanationExpression } from "@/lib/ergoMoments"

type ExplanationPanelProps = {
  isCorrect: boolean
  correctLetter: string
  explanation: string
  ref?: Ref<HTMLElement>
}

export function ExplanationPanel({ isCorrect, correctLetter, explanation, ref }: ExplanationPanelProps) {
  return (
    <section ref={ref} className="glass flex scroll-mb-28 flex-col gap-2 rounded-3xl p-5">
      <div className="flex items-center gap-3">
        <ErgoAvatar expression={explanationExpression(isCorrect)} width={48} className="shrink-0" />
        <p className={`font-semibold ${isCorrect ? "text-success" : "text-danger"}`}>
          {isCorrect ? "Acertou!" : `Não foi dessa vez. Resposta certa: ${correctLetter}`}
        </p>
      </div>
      <p className="leading-relaxed whitespace-pre-line text-fg-muted">{explanation}</p>
    </section>
  )
}
