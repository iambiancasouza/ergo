import { ErgoAvatar } from "@/components/ui/ErgoAvatar"
import type { ErgoTip } from "@/lib/ergoTip"

type ErgoTipBubbleProps = {
  tip: ErgoTip
  /** Largura do avatar em px: 84 no Início e no Resultado, menor na Questão. */
  avatarWidth?: number
}

export function ErgoTipBubble({ tip, avatarWidth = 84 }: ErgoTipBubbleProps) {
  return (
    <div className="flex items-center gap-3.5 text-left">
      <ErgoAvatar expression={tip.expression} width={avatarWidth} className="shrink-0" />
      <div className="relative min-w-0 flex-1 rounded-[20px] border border-white/10 bg-bubble-base px-4 py-3.5">
        {/* Como nos cards: o preenchimento entra 3 px no balão e tapa a borda; o contorno só nos lados. */}
        <svg aria-hidden="true" width="13" height="20" viewBox="0 0 13 20" className="absolute top-1/2 -left-2.75 -mt-2.5">
          <path d="M10 0 H13 V20 H10 L0 10 Z" className="fill-bubble-base" />
          <path d="M10 0 L0 10 L10 20" className="fill-none stroke-white/10" />
        </svg>
        <p className="text-[15px] leading-normal">
          {tip.parts.map((part, index) =>
            part.highlight ? (
              <b key={index} className="font-semibold text-danger">
                {part.text}
              </b>
            ) : (
              part.text
            ),
          )}
        </p>
      </div>
    </div>
  )
}
