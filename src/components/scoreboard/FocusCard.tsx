import Link from "next/link";

import { ProgressRing } from "@/components/ui/ProgressRing";
import { formatDuration } from "@/lib/formatDuration";
import type { ScoreboardTopic } from "@/services/stats.service";

type FocusCardProps = {
  topic: ScoreboardTopic;
  targetSeconds: number;
};

function detail(topic: ScoreboardTopic, targetSeconds: number): string {
  // Sem 5 respostas, o tema conta como 0% e vira o foco (regra do tema mais fraco).
  if (topic.averageMs === null) return "Poucas respostas ainda";
  const overTarget = topic.averageMs > targetSeconds * 1000;
  return `${formatDuration(topic.averageMs)} por questão${overTarget ? " · acima da meta" : ""}`;
}

// Borda, luz e halo do .glass (como os cartões do Treinar), com fundo laranja opaco: as estrelas não atravessam o cartão.
export function FocusCard({ topic, targetSeconds }: FocusCardProps) {
  return (
    <Link
      href={`/training/${topic.slug}`}
      className="glass flex items-center gap-3.5 rounded-3xl p-4.5 transition-transform duration-150 active:scale-[0.98]"
      style={{
        background: "color-mix(in srgb, var(--color-danger) 13%, var(--color-bg))",
        // Mesmo formato da sombra do .glass (halo embaixo + luz no topo), com o halo laranja.
        boxShadow: "0 8px 28px rgb(240 169 122 / 0.18), inset 0 1px 0 rgb(255 255 255 / 0.2)",
      }}
    >
      <ProgressRing percent={topic.accuracy} size={56} strokeWidth={6} colorClass="text-danger">
        <span className="text-[13px] font-medium tabular-nums">{topic.accuracy === null ? "—" : `${topic.accuracy}%`}</span>
      </ProgressRing>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-[11px] font-medium tracking-[0.14em] text-danger">ONDE FOCAR</span>
        <span className="text-base leading-snug font-medium tracking-[-0.01em] text-fg">{topic.name}</span>
        <span className="text-xs text-fg-subtle">{detail(topic, targetSeconds)}</span>
        <span className="sr-only">. Treinar este tema.</span>
      </span>
      <svg
        width="20"
        height="20"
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
  );
}
