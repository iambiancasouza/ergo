import type { ReactNode } from "react"

type LegalSectionProps = {
  title: string
  children: ReactNode
}

export function LegalSection({ title, children }: LegalSectionProps) {
  return (
    <section className="glass flex max-w-2xl flex-col gap-3 rounded-3xl p-5 leading-relaxed text-fg-muted md:p-6">
      <h2 className="text-lg font-semibold tracking-[-0.02em] text-fg">{title}</h2>
      {children}
    </section>
  )
}
