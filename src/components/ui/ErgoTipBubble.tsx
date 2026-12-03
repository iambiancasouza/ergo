import Link from "next/link"

import { ErgoAvatar } from "@/components/ui/ErgoAvatar"
import type { ErgoTip } from "@/lib/ergoTip"

type ErgoTipBubbleProps = {
  tip: ErgoTip
  /** Largura do avatar em px: 84 por padrão, menor na Questão. */
  avatarWidth?: number
  /** Com href, o balão inteiro vira link, com a seta à direita. */
  href?: string
}

const bubbleClass = "relative min-w-0 flex-1 rounded-[20px] border border-white/10 bg-bubble-base px-4 py-3.5"

export function ErgoTipBubble({ tip, avatarWidth = 84, href }: ErgoTipBubbleProps) {
  const content = (
    <>
      {/* Como nos cards: o preenchimento entra 3 px no balão e tapa a borda; o contorno só nos lados. */}
      <svg aria-hidden="true" width="13" height="20" viewBox="0 0 13 20" className="absolute top-1/2 -left-2.75 -mt-2.5">
        <path d="M10 0 H13 V20 H10 L0 10 Z" className="fill-bubble-base" />
        <path d="M10 0 L0 10 L10 20" className="fill-none stroke-white/10" />
      </svg>
      <p className="min-w-0 flex-1 text-[15px] leading-normal">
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
    </>
  )

  return (
    <div className="flex items-center gap-3.5 text-left">
      <ErgoAvatar expression={tip.expression} width={avatarWidth} className="shrink-0" />
      {href ? (
        <Link
          href={href}
          className={`${bubbleClass} flex items-center gap-2 transition-transform duration-150 active:scale-[0.98]`}
        >
          {content}
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="shrink-0 text-danger"
          >
            <path d="M9 6l6 6-6 6" />
          </svg>
        </Link>
      ) : (
        <div className={bubbleClass}>{content}</div>
      )}
    </div>
  )
}
