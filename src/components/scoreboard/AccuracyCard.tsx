import { ProgressRing } from "@/components/ui/ProgressRing";
import { sparklinePoints } from "@/lib/sparkline";
import type { AccuracyChange, WeekAccuracy } from "@/lib/stats";

type AccuracyCardProps = {
  /** % de acerto nos últimos 7 dias; null sem respostas. */
  accuracy: number | null;
  weeks: WeekAccuracy[];
  change: AccuracyChange | null;
};

// Caixa do desenho da linha. Ela estica até a largura do cartão: os pontos e rótulos vão por cima,
// em HTML e em %, para não esticarem junto (um círculo esticado vira oval).
const chart = { width: 320, height: 88, padding: 22 };

// "2026-10-05" → "5/10"
function shortDay(dayKey: string): string {
  return `${Number(dayKey.slice(8))}/${Number(dayKey.slice(5, 7))}`;
}

function ChangeText({ change }: { change: AccuracyChange }) {
  const span = `em ${change.weeks} semanas`;
  if (change.points > 0) return <p className="text-sm font-medium text-success">+{change.points} pts {span}</p>;
  // Queda em cinza, não em laranja: a linha já mostra, sem tom de bronca.
  if (change.points < 0) return <p className="text-sm font-medium text-fg-muted">−{-change.points} pts {span}</p>;
  return <p className="text-sm font-medium text-fg-muted">Estável {span}</p>;
}

function WeeksLine({ weeks }: { weeks: WeekAccuracy[] }) {
  const points = sparklinePoints(
    weeks.map((week) => week.accuracy),
    chart,
  );
  const line = points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`).join(" ");
  const first = points[0];
  const last = points[points.length - 1];
  const area = `${line} L${last.x} ${chart.height} L${first.x} ${chart.height} Z`;
  const toLeft = (x: number) => `${(x / chart.width) * 100}%`;
  const toTop = (y: number) => `${(y / chart.height) * 100}%`;
  // Só aparece com 2 ou mais semanas com respostas: sempre há mais de uma semana.
  const step = (chart.width - 2 * chart.padding) / (weeks.length - 1);

  return (
    <div className="flex w-full flex-col gap-2">
      <ol className="sr-only">
        {weeks.map((week) => (
          <li key={week.label}>
            {week.label}, de {shortDay(week.firstDay)} a {shortDay(week.lastDay)}
            {week.isCurrent ? " (esta semana)" : ""}:{" "}
            {week.accuracy === null
              ? "sem respostas"
              : `${week.accuracy}% de acerto em ${week.answered} ${week.answered === 1 ? "questão" : "questões"}`}
          </li>
        ))}
      </ol>

      <div aria-hidden="true" className="relative h-22 w-full">
        <svg
          viewBox={`0 0 ${chart.width} ${chart.height}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
        >
          <path d={area} className="fill-accent/10" />
          <path
            d={line}
            fill="none"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="stroke-accent"
          />
        </svg>
        {points.map((point) => {
          const isCurrent = weeks[point.index].isCurrent;
          return (
            <span
              key={point.index}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent ${
                isCurrent ? "size-3 bg-accent" : "size-2.5 bg-bg"
              }`}
              style={{ left: toLeft(point.x), top: toTop(point.y) }}
            />
          );
        })}
      </div>

      {/* Um rótulo embaixo de cada semana, na mesma posição horizontal do ponto. */}
      <div aria-hidden="true" className="relative h-8 w-full">
        {weeks.map((week, index) => (
          <span
            key={week.label}
            className="absolute flex -translate-x-1/2 flex-col items-center text-xs leading-tight tabular-nums"
            style={{ left: toLeft(chart.padding + index * step) }}
          >
            <span className={week.isCurrent ? "font-medium text-accent" : "text-fg-muted"}>
              {week.accuracy === null ? "—" : `${week.accuracy}%`}
            </span>
            <span className={week.isCurrent ? "text-accent" : "text-fg-subtle"}>
              {week.isCurrent ? "agora" : week.label}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function AccuracyCard({ accuracy, weeks, change }: AccuracyCardProps) {
  const weeksWithData = weeks.filter((week) => week.accuracy !== null).length;

  return (
    <section className="glass flex flex-col items-center rounded-[28px] px-5 pt-6 pb-5">
      <h2 className="sr-only">Acertos</h2>
      <ProgressRing percent={accuracy} size={168} strokeWidth={12} colorClass="text-accent">
        <span className="text-[44px] leading-none font-medium tracking-[-0.02em] tabular-nums">
          {accuracy === null ? "—" : `${accuracy}%`}
        </span>
        <span className="mt-1 text-[13px] text-fg-subtle">acertos · 7 dias</span>
      </ProgressRing>

      {change ? (
        <div className="mt-3.5">
          <ChangeText change={change} />
        </div>
      ) : null}

      <div className="mt-4 w-full">
        {weeksWithData >= 2 ? (
          <WeeksLine weeks={weeks} />
        ) : (
          <p className="text-center text-sm text-fg-muted">
            {weeks.length === 0
              ? "Responda algumas questões para ver seus acertos aqui."
              : "A linha da evolução aparece a partir da segunda semana de treino."}
          </p>
        )}
      </div>
    </section>
  );
}
