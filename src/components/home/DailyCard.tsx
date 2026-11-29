import Link from "next/link";

import { primaryButton } from "@/components/auth/authStyles";
import type { DailyMix, DailyMixKind } from "@/lib/dailyDescription";

type DailyCardProps = {
  questionCount: number;
  mix: DailyMix;
  minutes: number;
};

// Revisão em laranja (são questões que a pessoa errou), nova em lilás, repetida em cinza.
const segmentColor: Record<DailyMixKind, string> = {
  review: "bg-danger",
  new: "bg-accent",
  repeat: "bg-fg-subtle",
};

const countColor: Record<DailyMixKind, string> = {
  review: "text-danger",
  new: "text-accent",
  repeat: "text-fg",
};

export function DailyCard({ questionCount, mix, minutes }: DailyCardProps) {
  // Um pedaço por questão, na ordem do treino: revisões, novas, repetidas.
  const segments = mix.parts.flatMap((part) => Array.from({ length: part.count }, () => part.kind));

  return (
    <section className="glass flex flex-col rounded-3xl p-5">
      {/* "Treino do dia" é o título; a quantidade vira apoio e cabe numa linha no celular. */}
      <h2 className="text-2xl leading-tight font-semibold tracking-[-0.02em]">Treino do dia</h2>
      <p className="mt-1 text-[15px] text-fg-muted">
        {questionCount} {questionCount === 1 ? "questão" : "questões"} em ritmo de prova
      </p>

      {/* A legenda abaixo já diz o mesmo em texto. */}
      <div
        aria-hidden="true"
        className="mt-5 grid gap-1"
        style={{ gridTemplateColumns: `repeat(${segments.length}, minmax(0, 1fr))` }}
      >
        {segments.map((kind, index) => (
          <span key={index} className={`h-2 rounded-full ${segmentColor[kind]}`} />
        ))}
      </div>

      <p className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-fg-muted">
        {mix.parts.map((part) => (
          <span key={part.kind}>
            <span className={`font-semibold ${countColor[part.kind]}`}>{part.count}</span> {part.label}
            {part.kind === "new" && mix.focusTopicName ? ` · ${mix.focusTopicName}` : null}
          </span>
        ))}
      </p>

      <Link href="/training/daily" className={`${primaryButton} mt-5`}>
        Começar · ~{minutes} min
      </Link>
    </section>
  );
}
