import Link from "next/link";

import { ProgressRing } from "@/components/ui/ProgressRing";
import { formatDuration } from "@/lib/formatDuration";
import { mosaicSpans } from "@/lib/topicMosaic";
import type { ScoreboardTopic } from "@/services/stats.service";

type TopicMosaicProps = {
  /** Do maior acerto para o menor, sem o tema do "Onde focar". */
  topics: ScoreboardTopic[];
  targetSeconds: number;
};

// Lilás misturado ao fundo, de 6% (0% de acerto) a 30% (100%). Opaco, como o .glass: as estrelas
// do fundo não atravessam o bloco. Acima de 30%, o tempo em cinza-claro ficaria abaixo de 4,5:1.
function tint(accuracy: number): string {
  const percent = Math.round(6 + (accuracy / 100) * 24);
  return `color-mix(in srgb, var(--color-accent) ${percent}%, var(--color-bg))`;
}

const legendSteps = [10, 40, 70, 100];

function accessibleText(topic: ScoreboardTopic, overTarget: boolean): string {
  if (topic.accuracy === null || topic.averageMs === null) return `${topic.name}: poucas respostas ainda`;
  return `${topic.name}: ${topic.accuracy}% de acerto, ${formatDuration(topic.averageMs)} por questão${
    overTarget ? ", acima da meta" : ""
  }`;
}

export function TopicMosaic({ topics, targetSeconds }: TopicMosaicProps) {
  const spans = mosaicSpans(topics.length);

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className="text-lg font-semibold">Seus temas</h2>
        <span aria-hidden="true" className="flex items-center gap-1.5 text-xs text-fg-subtle">
          menos
          {legendSteps.map((step) => (
            <span key={step} className="size-3.5 rounded-sm border border-glass-border" style={{ backgroundColor: tint(step) }} />
          ))}
          mais acerto
        </span>
      </div>

      {/* dense: os blocos largos e os comuns se encaixam sem deixar buraco. */}
      <ul className="grid auto-rows-28 grid-flow-row-dense grid-cols-3 gap-2">
        {topics.map((topic, index) => {
          const overTarget = topic.averageMs !== null && topic.averageMs > targetSeconds * 1000;
          return (
            <li key={topic.topicId} className={spans[index] === 2 ? "col-span-2" : undefined}>
              {/* Borda, luz e halo do .glass (como os cartões do Treinar); só a cor muda com o acerto. */}
              <Link
                href={`/training/${topic.slug}`}
                aria-label={accessibleText(topic, overTarget)}
                className="glass flex size-full flex-col justify-between rounded-[20px] p-3 transition-transform duration-150 active:scale-[0.97]"
                style={topic.accuracy === null ? undefined : { background: tint(topic.accuracy) }}
              >
                <span className="text-xs leading-snug text-fg/90">{topic.name}</span>
                {/* % e tempo empilhados ao lado do anel: lado a lado não cabem num bloco estreito do celular. */}
                <span className="flex items-center gap-2">
                  <ProgressRing percent={topic.accuracy} size={30} strokeWidth={3} colorClass="text-fg" />
                  <span className="flex flex-col leading-tight">
                    <span className="text-base font-medium tracking-[-0.01em] text-fg tabular-nums">
                      {topic.accuracy === null ? "—" : `${topic.accuracy}%`}
                    </span>
                    {topic.averageMs === null ? null : (
                      <span className={`text-[11px] tabular-nums ${overTarget ? "text-danger" : "text-fg-muted"}`}>
                        {formatDuration(topic.averageMs)}
                      </span>
                    )}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
