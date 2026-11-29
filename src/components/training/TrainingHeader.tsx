import Link from "next/link";

import { formatDuration } from "@/lib/formatDuration";

type TrainingHeaderProps = {
  title: string;
  exitHref: string;
  position: number;
  /** Dificuldade de cada questão do treino, na ordem (o tamanho é o total). */
  difficulties: number[];
  elapsedMs: number;
  targetSeconds: number;
};

// Tons de lilás (tokens do globals.css): verde e laranja já querem dizer acerto e erro.
const difficultyColor: Record<number, string> = {
  1: "bg-difficulty-easy",
  2: "bg-difficulty-medium",
  3: "bg-difficulty-hard",
};

const difficultyLabel: Record<number, string> = { 1: "fácil", 2: "média", 3: "difícil" };

export function TrainingHeader({ title, exitHref, position, difficulties, elapsedMs, targetSeconds }: TrainingHeaderProps) {
  const isOverTarget = elapsedMs > targetSeconds * 1000;
  const total = difficulties.length;
  const currentLabel = difficultyLabel[difficulties[position - 1]];

  return (
    <header className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={exitHref}
          aria-label="Sair do treino"
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/12 bg-surface text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </Link>

        {/* flex-1 + min-w-0: o meio ocupa o espaço entre o × e o cronômetro, e o título longo corta com "…". */}
        <div className="flex min-w-0 flex-1 flex-col text-center">
          <p className="truncate text-sm text-fg-muted">{title}</p>
          <p className="truncate font-semibold">
            Questão {position} de {total}
            {currentLabel ? <span className="sr-only">, dificuldade {currentLabel}</span> : null}
          </p>
        </div>

        <p className="w-24 shrink-0 text-right text-sm tabular-nums">
          <span className={isOverTarget ? "font-semibold text-danger" : "font-semibold text-fg"}>
            {formatDuration(elapsedMs)}
          </span>
          <span className="text-fg-subtle"> / {formatDuration(targetSeconds * 1000)}</span>
        </p>
      </div>

      {/* Um pedaço por questão: os já alcançados ganham a cor da dificuldade da sua questão. */}
      <div
        role="progressbar"
        aria-label="Progresso do treino"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={position}
        className="flex gap-1"
      >
        {difficulties.map((difficulty, index) => (
          <span
            key={index}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
              index < position ? (difficultyColor[difficulty] ?? "bg-accent") : "bg-white/10"
            }`}
          />
        ))}
      </div>
    </header>
  );
}
