import { formatDuration } from "@/lib/formatDuration"
import type { SessionStats } from "@/lib/sessionResult"

type ResultStatsProps = {
  stats: SessionStats
  targetSeconds: number
}

export function ResultStats({ stats, targetSeconds }: ResultStatsProps) {
  const isAverageOverTarget = stats.averageMs > targetSeconds * 1000

  return (
    <dl className="grid w-full grid-cols-2 gap-3 text-left">
      <div className="glass flex flex-col gap-1 rounded-3xl px-5 py-4">
        <dt className="text-sm text-fg-muted">média por questão · meta {formatDuration(targetSeconds * 1000)}</dt>
        <dd className="order-first text-2xl font-medium tabular-nums">
          <span className={isAverageOverTarget ? "text-danger" : "text-fg"}>{formatDuration(stats.averageMs)}</span>
        </dd>
      </div>
      <div className="glass flex flex-col gap-1 rounded-3xl px-5 py-4">
        <dt className="text-sm text-fg-muted">tempo total</dt>
        <dd className="order-first text-2xl font-medium tabular-nums">{formatDuration(stats.totalMs)}</dd>
      </div>
    </dl>
  )
}
