"use client"

import { useOptimistic, useState, useTransition } from "react"

import { updateTargetSeconds } from "@/app/actions/profile"
import { sessionSize } from "@/lib/dailySession"
import { formatDuration } from "@/lib/formatDuration"
import { estimatedMinutes, targetChoices } from "@/lib/targetTime"

const pillClass =
  "flex h-11 min-w-0 flex-1 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-surface-raised text-sm font-medium text-fg-muted tabular-nums transition-[background-color,border-color,color] duration-150 has-checked:border-white/28 has-checked:bg-accent-deep has-checked:text-white has-checked:shadow-[inset_0_1px_0_rgb(255_255_255/0.45),0_6px_18px_rgb(95_70_157/0.45)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"

export function TargetTimeCard({ targetSeconds }: { targetSeconds: number }) {
  // A escolha aparece na hora; se a gravação falhar, volta sozinha para a meta salva.
  const [shown, setShown] = useOptimistic(targetSeconds)
  const [, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function choose(seconds: number) {
    setError(null)
    startTransition(async () => {
      setShown(seconds)
      const result = await updateTargetSeconds(seconds)
      if (!result.ok) setError(result.error)
    })
  }

  return (
    <section className="glass flex flex-col gap-3.5 rounded-3xl p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="targetTimeTitle" className="text-[17px] font-semibold tracking-[-0.02em]">
          Meta por questão
        </h2>
        {/* O leitor de tela já ouve a opção marcada. */}
        <p aria-hidden="true" className="text-sm text-accent tabular-nums">
          {formatDuration(shown * 1000)}
        </p>
      </div>

      <div role="radiogroup" aria-labelledby="targetTimeTitle" className="flex gap-2">
        {targetChoices(targetSeconds).map((choice) => (
          <label key={choice.seconds} className={pillClass}>
            <input
              type="radio"
              name="targetSeconds"
              value={choice.seconds}
              checked={choice.seconds === shown}
              onChange={() => choose(choice.seconds)}
              aria-label={choice.spoken}
              className="sr-only"
            />
            {choice.label}
          </label>
        ))}
      </div>

      <p className="text-[13px] leading-normal text-fg-subtle">
        O cronômetro avisa quando você passar disso. Treino do dia: cerca de {estimatedMinutes(sessionSize, shown)} min.
      </p>
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </section>
  )
}
