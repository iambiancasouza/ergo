import type { ReactNode } from "react";

type ProgressRingProps = {
  /** 0 a 100; null desenha só o trilho (sem dados). */
  percent: number | null;
  /** Lado do anel, em px. */
  size: number;
  strokeWidth: number;
  /** Cor do arco, por classe de texto (o arco usa currentColor). Ex.: "text-accent". */
  colorClass: string;
  /** O que aparece no meio do anel. */
  children?: ReactNode;
};

/** Anel de porcentagem. Decorativo: o número precisa estar escrito no meio ou ao lado. */
export function ProgressRing({ percent, size, strokeWidth, colorClass, children }: ProgressRingProps) {
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const length = 2 * Math.PI * radius;

  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      {/* Giro pelo atributo do SVG: um transform de CSS cria uma camada que aparece como um quadrado no Safari. */}
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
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
            className={colorClass}
          />
        ) : null}
      </svg>
      {children ? <span className="absolute inset-0 flex flex-col items-center justify-center">{children}</span> : null}
    </span>
  );
}
