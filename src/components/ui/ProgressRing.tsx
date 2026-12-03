import type { ReactNode } from "react"

type ProgressRingProps = {
  /** 0 a 100; null desenha só o trilho (sem dados). */
  percent: number | null
  /** Lado do anel, em px. */
  size: number
  strokeWidth: number
  /** Cor do arco, por classe de texto (o arco usa currentColor). Ex.: "text-accent". */
  colorClass: string
  /** O arco brilha na própria cor. */
  glow?: boolean
  /** O que aparece no meio do anel. */
  children?: ReactNode
}

/** Anel de porcentagem. Decorativo: o número precisa estar escrito no meio ou ao lado. */
export function ProgressRing({ percent, size, strokeWidth, colorClass, glow = false, children }: ProgressRingProps) {
  const center = size / 2
  const radius = (size - strokeWidth) / 2
  const length = 2 * Math.PI * radius

  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      {/* Giro pelo atributo do SVG: um transform de CSS cria uma camada que aparece como um quadrado no Safari. */}
      {/* overflow visível: sem ele, o brilho do arco é cortado na borda do SVG. */}
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
        className={glow ? "overflow-visible" : undefined}
      >
        <circle cx={center} cy={center} r={radius} fill="none" strokeWidth={strokeWidth} className="stroke-white/10" />
        {percent !== null && percent > 0 ? (
          <circle
            cx={center}
            cy={center}
            r={radius}
            transform={`rotate(-90 ${center} ${center})`}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${((length * percent) / 100).toFixed(2)} ${length.toFixed(2)}`}
            className={glow ? `${colorClass} drop-shadow-[0_0_5px_currentColor]` : colorClass}
          />
        ) : null}
      </svg>
      {children ? <span className="absolute inset-0 flex flex-col items-center justify-center">{children}</span> : null}
    </span>
  )
}
