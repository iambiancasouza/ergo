import Link from "next/link"

import { TopicHint } from "@/components/scoreboard/TopicHint"
import { ProgressRing } from "@/components/ui/ProgressRing"
import { formatDuration } from "@/lib/formatDuration"
import type { ScoreboardTopic } from "@/services/stats.service"

type TopicRingsProps = {
  /** Do maior acerto para o menor, sem o tema mais fraco (o do balão do Ergo). */
  topics: ScoreboardTopic[]
  targetSeconds: number
}

// Lilás misturado ao fundo, de 35% (0% de acerto) a 100% (100%): abaixo de 35% o arco some no fundo.
function ringColor(accuracy: number): string {
  const percent = Math.round(35 + (accuracy / 100) * 65)
  return `color-mix(in srgb, var(--color-accent) ${percent}%, var(--color-bg))`
}

// O halo também segue o acerto: de 12% a 40% de lilás, por fora e no miolo do anel.
function halo(accuracy: number): string {
  const percent = Math.round(12 + (accuracy / 100) * 28)
  const glow = `color-mix(in srgb, var(--color-accent) ${percent}%, transparent)`
  return `0 0 16px ${glow}, inset 0 0 16px ${glow}`
}

const legendSteps = [10, 40, 70, 100]

// A lâmpada ocupa as colunas que sobram na última linha; com a grade cheia, ganha uma linha só dela.
const hintSpan = ["col-span-3", "col-span-2", "col-span-1"]

function accessibleText(topic: ScoreboardTopic, overTarget: boolean): string {
  if (topic.accuracy === null || topic.averageMs === null) return `${topic.name}: poucas respostas ainda`
  return `${topic.name}: ${topic.accuracy}% de acerto, ${formatDuration(topic.averageMs)} por questão${
    overTarget ? ", acima da meta" : ""
  }`
}

export function TopicRings({ topics, targetSeconds }: TopicRingsProps) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className="text-lg font-semibold">Seus temas</h2>
        <span aria-hidden="true" className="flex items-center gap-1.5 text-xs text-fg-subtle">
          menos
          {legendSteps.map((step) => (
            <span key={step} className="size-2.5 rounded-full" style={{ backgroundColor: ringColor(step) }} />
          ))}
          mais acerto
        </span>
      </div>

      <ul className="grid grid-cols-3 gap-2">
        {topics.map((topic) => {
          const overTarget = topic.averageMs !== null && topic.averageMs > targetSeconds * 1000
          return (
            <li key={topic.topicId}>
              <Link
                href={`/training/${topic.slug}`}
                aria-label={accessibleText(topic, overTarget)}
                className="flex flex-col items-center gap-2.5 rounded-[20px] px-1 py-3"
              >
                {/* O arco usa currentColor: a cor vem deste span, que também leva o halo. O fundo opaco
                    esconde as estrelas no miolo; o halo de dentro fica por cima dele. */}
                <span
                  className="rounded-full bg-bg"
                  style={
                    topic.accuracy === null
                      ? undefined
                      : { color: ringColor(topic.accuracy), boxShadow: halo(topic.accuracy) }
                  }
                >
                  <ProgressRing percent={topic.accuracy} size={64} strokeWidth={4} colorClass="" glow>
                    <span className="text-[15px] leading-tight font-medium text-fg tabular-nums">
                      {topic.accuracy === null ? "—" : `${topic.accuracy}%`}
                    </span>
                    {topic.averageMs === null ? null : (
                      <span className={`text-[11px] leading-tight tabular-nums ${overTarget ? "text-danger" : "text-fg-subtle"}`}>
                        {formatDuration(topic.averageMs)}
                      </span>
                    )}
                  </ProgressRing>
                </span>
                <span className="text-center text-xs leading-snug text-fg-muted">
                  {topic.name}
                </span>
              </Link>
            </li>
          )
        })}
        {/* O centro da lâmpada fica 8 px abaixo do centro dos anéis (py-3 + 32 px = 44 px). */}
        <li className={`${hintSpan[topics.length % 3]} mt-4 flex h-18 items-center justify-center`}>
          <TopicHint bubbleAlign={topics.length % 3 === 2 ? "end" : "center"} />
        </li>
      </ul>
    </section>
  )
}
