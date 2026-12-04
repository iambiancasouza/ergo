import type { WeekDay, WeekStrip as WeekStripData } from "@/lib/weekStrip"

const circleBase = "flex size-9 items-center justify-center rounded-full"

const circleByState: Record<WeekDay["state"], string> = {
  done: "bg-accent text-bg",
  missed: "bg-white/8 text-fg-subtle",
  today: "border-[1.5px] border-dashed border-accent text-accent",
  empty: "border border-white/12",
}

export function WeekStrip({ days, trainedCount }: WeekStripData) {
  const todayDone = days.some((day) => day.isToday && day.state === "done")
  const summary =
    trainedCount === 0
      ? "nenhum dia com treino ainda"
      : `${trainedCount} de 7 dias com treino${todayDone ? ", incluindo hoje" : ", hoje ainda falta"}`

  return (
    <section className="glass flex flex-col gap-3.5 rounded-3xl p-4 md:self-center">
      <header className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold tracking-[-0.02em]">Sua semana</h2>
        <p aria-hidden="true" className="text-sm text-accent">
          {trainedCount === 0 ? "comece hoje" : `${trainedCount} de 7 dias`}
        </p>
      </header>
      <p className="sr-only">Sua semana: {summary}.</p>

      {/* O resumo acima já diz tudo ao leitor de tela; os círculos um a um seriam ruído. */}
      <ol aria-hidden="true" className="grid grid-cols-7 justify-items-center gap-1">
        {days.map((day) => (
          <li key={day.dayKey} className="flex flex-col items-center gap-1.5">
            <span className={`text-xs ${day.isToday ? "font-semibold text-fg" : "text-fg-subtle"}`}>{day.letter}</span>
            <span className={`${circleBase} ${circleByState[day.state]}`}>
              <DayMark state={day.state} />
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

function DayMark({ state }: { state: WeekDay["state"] }) {
  if (state === "done") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    )
  }
  if (state === "missed") return <span className="text-sm">–</span>
  if (state === "today") return <span className="text-[11px] font-semibold">hoje</span>
  return null
}
