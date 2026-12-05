"use client"

import { useOptimistic, useState, useTransition } from "react"

import { saveTip, unsaveTip } from "@/app/actions/tips"

export function SaveTipButton({ tipId, saved }: { tipId: number; saved: boolean }) {
  const [shownSaved, setShownSaved] = useOptimistic(saved)
  const [, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function toggle() {
    const next = !shownSaved
    setError(null)
    startTransition(async () => {
      setShownSaved(next)
      const result = next ? await saveTip(tipId) : await unsaveTip(tipId)
      if (!result.ok) setError(result.error)
    })
  }

  // Nome fixo com aria-pressed: o leitor de tela diz "Salvar dica, pressionado" quando está salva.
  return (
    <div className="ml-auto flex items-center gap-2">
      {error ? (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : null}
      {/* O botão tem 44 px de altura para o toque; a pílula desenhada é menor, centrada nele. */}
      <button
        type="button"
        onClick={toggle}
        aria-pressed={shownSaved}
        aria-label="Salvar dica"
        className="group -my-1 flex h-11 shrink-0 items-center"
      >
        <span className="flex h-7 items-center gap-1 rounded-full border border-white/12 bg-surface-raised px-2.5 text-xs text-fg-subtle transition-colors duration-150 group-hover:text-fg-muted group-aria-pressed:border-accent/35 group-aria-pressed:bg-accent/12 group-aria-pressed:text-accent">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill={shownSaved ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 3.5h12v17l-6-4.5-6 4.5z" />
          </svg>
          <span aria-hidden="true">{shownSaved ? "Salva" : "Salvar"}</span>
        </span>
      </button>
    </div>
  )
}
