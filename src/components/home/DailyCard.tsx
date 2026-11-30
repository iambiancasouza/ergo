import Link from "next/link"

import { primaryButton, secondaryButton } from "@/components/auth/authStyles"
import type { DailyMix, DailyMixKind } from "@/lib/dailyDescription"
import type { DailyProgress } from "@/lib/dailyProgress"
import { formatDuration } from "@/lib/formatDuration"

type DailyCardProps = {
  progress: DailyProgress
  /** Questões a responder: o treino inteiro, ou só as que faltam se já começou. */
  questionCount: number
  mix: DailyMix
  minutes: number
}

// Revisão em laranja (são questões que a pessoa errou), nova em lilás, repetida em cinza.
const segmentColor: Record<DailyMixKind, string> = {
  review: "bg-danger",
  new: "bg-accent",
  repeat: "bg-fg-subtle",
}

const countColor: Record<DailyMixKind, string> = {
  review: "text-danger",
  new: "text-accent",
  repeat: "text-fg",
}

export function DailyCard({ progress, questionCount, mix, minutes }: DailyCardProps) {
  if (progress.status === "done") return <DoneCard progress={progress} />

  const answered = progress.status === "inProgress" ? progress.answered.length : 0
  const total = answered + questionCount
  // Em andamento, a barra vira progresso: lilás nas respondidas. O laranja já quer dizer "revisão" no
  // plano e "erro" no resultado, por isso não marca respondida.
  const segments =
    progress.status === "inProgress"
      ? Array.from({ length: total }, (_, index) => (index < answered ? "bg-accent" : "bg-white/12"))
      : mix.parts.flatMap((part) => Array.from({ length: part.count }, () => segmentColor[part.kind]))

  return (
    <section className="glass flex flex-col rounded-3xl p-5">
      {/* "Treino do dia" é o título; a quantidade vira apoio e cabe numa linha no celular. */}
      <h2 className="text-2xl leading-tight font-semibold tracking-[-0.02em]">Treino do dia</h2>
      <p className="mt-1 text-[15px] text-fg-muted">
        {total} {total === 1 ? "questão" : "questões"} em ritmo de prova
      </p>

      <SegmentBar segments={segments} />

      <p className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-fg-muted">
        {progress.status === "inProgress" ? (
          <span>
            <span className="font-semibold text-accent">{answered}</span> de {total} respondidas
          </span>
        ) : (
          mix.parts.map((part) => (
            <span key={part.kind}>
              <span className={`font-semibold ${countColor[part.kind]}`}>{part.count}</span> {part.label}
              {part.kind === "new" && mix.focusTopicName ? ` · ${mix.focusTopicName}` : null}
            </span>
          ))
        )}
      </p>

      <Link href="/training/daily" className={`${primaryButton} mt-5`}>
        {progress.status === "inProgress" ? "Continuar" : "Começar"} · ~{minutes} min
      </Link>
    </section>
  )
}

function DoneCard({ progress }: { progress: Extract<DailyProgress, { status: "done" }> }) {
  const total = progress.results.length
  const wrong = total - progress.correct

  return (
    <section className="glass flex flex-col rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl leading-tight font-semibold tracking-[-0.02em]">Treino do dia</h2>
        <span className="rounded-full bg-surface-success px-3 py-1 text-[13px] font-medium text-success">✓ feito</span>
      </div>
      <p className="mt-1 text-[15px] text-fg-muted">
        <span className="font-medium text-fg">
          {progress.correct} de {total}
        </span>{" "}
        · {formatDuration(progress.averageMs)} por questão
      </p>

      <SegmentBar segments={progress.results.map((isCorrect) => (isCorrect ? "bg-success" : "bg-danger"))} />

      <p className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-fg-muted">
        <span>
          <span className="font-semibold text-success">{progress.correct}</span> {progress.correct === 1 ? "acerto" : "acertos"}
        </span>
        {wrong > 0 ? (
          <span>
            <span className="font-semibold text-danger">{wrong}</span> {wrong === 1 ? "erro volta" : "erros voltam"} amanhã
          </span>
        ) : null}
      </p>

      <Link href={`/result/${progress.sessionId}`} className={`${secondaryButton} mt-5`}>
        Ver correção
      </Link>
    </section>
  )
}

// Escondida do leitor de tela: a legenda abaixo dela já diz o mesmo em texto.
function SegmentBar({ segments }: { segments: string[] }) {
  return (
    <div
      aria-hidden="true"
      className="mt-5 grid gap-1"
      style={{ gridTemplateColumns: `repeat(${segments.length}, minmax(0, 1fr))` }}
    >
      {segments.map((color, index) => (
        <span key={index} className={`h-2 rounded-full ${color}`} />
      ))}
    </div>
  )
}
