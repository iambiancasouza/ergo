import type { WeekDay } from "@/lib/stats";

type WeekStripProps = {
  week: WeekDay[];
  streak: number;
  trainedToday: boolean;
};

function streakText(streak: number, trainedToday: boolean) {
  if (streak === 0) return <span>Comece sua sequência hoje</span>;
  return (
    <span>
      <span className="font-semibold text-fg">{streak === 1 ? "1 dia" : `${streak} dias`}</span>{" "}
      {streak === 1 ? "seguido" : "seguidos"} · {trainedToday ? "hoje concluído" : "falta hoje"}
    </span>
  );
}

export function WeekStrip({ week, streak, trainedToday }: WeekStripProps) {
  const trainedCount = week.filter((day) => day.trained).length;

  return (
    <section className="flex flex-col gap-3">
      <p className="flex items-center gap-1.5 text-sm text-fg-muted">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="text-danger"
        >
          <path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5.5 1-8.5z" />
        </svg>
        {streakText(streak, trainedToday)}
        <span className="sr-only">. {trainedCount} de 7 dias com treino nesta semana.</span>
      </p>

      {/* As bolinhas repetem o que a frase já diz: o leitor de tela fica só com a frase. */}
      <ol aria-hidden="true" className="grid grid-cols-7 gap-1.5">
        {week.map((day) => (
          <li key={day.dayKey} className="flex flex-col items-center gap-1.5">
            <span className="text-xs text-fg-subtle">{day.letter}</span>
            {day.trained ? (
              <span
                className={`flex size-9.5 items-center justify-center rounded-full border bg-accent/20 ${
                  day.isToday ? "border-accent" : "border-accent/45"
                }`}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-accent"
                >
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
            ) : day.isToday ? (
              <span className="flex size-9.5 items-center justify-center rounded-full border-2 border-dashed border-accent text-[13px] font-semibold text-accent">
                {Number(day.dayKey.slice(8))}
              </span>
            ) : (
              <span className="size-9.5 rounded-full border border-white/10" />
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
