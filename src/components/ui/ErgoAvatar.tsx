import Image from "next/image"

import type { ErgoExpression } from "@/lib/ergoTip"

type ErgoAvatarProps = {
  expression: ErgoExpression
  /** Largura em px; a altura segue a proporção do desenho (800 × 860). */
  width: number
  className?: string
}

// Decorativo: o que o Ergo diz está sempre no balão ao lado, em texto.
export function ErgoAvatar({ expression, width, className }: ErgoAvatarProps) {
  return (
    <Image
      src={`/ergoAvatar/${expression}.svg`}
      alt=""
      width={width}
      height={Math.round((width * 860) / 800)}
      draggable={false}
      unoptimized
      className={`pointer-events-none select-none ${className ?? ""}`}
    />
  )
}
