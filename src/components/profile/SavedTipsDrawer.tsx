"use client"

import { MotionConfig, motion } from "framer-motion"
import { useOptimistic, useState, useTransition } from "react"

import { unsaveTip } from "@/app/actions/tips"
import { Bulb } from "@/components/ui/Bulb"
import { useSideDrawer } from "@/hooks/useSideDrawer"
import { formatDayKey } from "@/lib/dayKey"
import type { SavedTip } from "@/lib/savedTips"

export function SavedTipsDrawer({ savedTips }: { savedTips: SavedTip[] }) {
  const { state, open, close, dialogProps, panelProps } = useSideDrawer()
  // A dica sai da lista na hora; se a remoção falhar, volta sozinha.
  const [shownTips, removeShown] = useOptimistic(savedTips, (tips, tipId: number) =>
    tips.filter((saved) => saved.tip.id !== tipId),
  )
  const [, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function openDrawer() {
    setError(null)
    open()
  }

  function remove(tipId: number) {
    setError(null)
    startTransition(async () => {
      removeShown(tipId)
      const result = await unsaveTip(tipId)
      if (!result.ok) setError(result.error)
    })
  }

  return (
    <>
      <button
        type="button"
        onClick={openDrawer}
        aria-haspopup="dialog"
        className="glass flex h-16 w-full items-center gap-3 rounded-3xl pr-4 pl-3 text-left transition-transform duration-150 active:scale-[0.98]"
      >
        <Bulb size={36} />
        <span className="min-w-0 flex-1 font-semibold tracking-[-0.02em]">Minhas dicas salvas</span>
        <span className="text-sm text-fg-subtle tabular-nums">{savedTips.length}</span>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0 text-fg-subtle"
        >
          <path d="M9 6l6 6-6 6" />
        </svg>
      </button>

      {/* m-0 ml-auto: encosta o painel na direita da tela (o <dialog> centraliza por padrão). */}
      <dialog
        {...dialogProps}
        aria-labelledby="savedTipsTitle"
        className="side-drawer m-0 ml-auto h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-0 text-fg backdrop:bg-black/60 backdrop:backdrop-blur-sm md:max-w-md"
      >
        {state === "closed" ? null : (
          <MotionConfig reducedMotion="user">
            <motion.div
              {...panelProps}
              className="flex h-full flex-col bg-bg pt-[env(safe-area-inset-top)] md:border-l md:border-glass-border"
            >
              <header className="flex items-center gap-3 px-5 pt-4 pb-3">
                <h2 id="savedTipsTitle" className="min-w-0 flex-1 text-xl font-semibold tracking-[-0.02em]">
                  Minhas dicas salvas
                </h2>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Fechar"
                  className="-mr-2 flex size-11 shrink-0 items-center justify-center rounded-full text-fg-muted"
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
                </button>
              </header>

              {error ? (
                <p role="alert" className="px-5 pb-2 text-sm text-danger">
                  {error}
                </p>
              ) : null}

              {shownTips.length === 0 ? (
                <p className="px-5 pt-2 text-[15px] leading-normal text-fg-muted">
                  Nenhuma dica salva ainda. No Início, toque em <span className="text-accent">Salvar</span> no card da
                  dica do dia para guardá-la aqui.
                </p>
              ) : (
                <ul className="flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-5 pt-1 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
                  {shownTips.map(({ tip, savedOn }) => (
                    <li key={tip.id} className="glass flex flex-col gap-2 rounded-3xl p-4">
                      <div className="flex items-start gap-3">
                        <p className="min-w-0 flex-1 pt-1 text-xs font-bold tracking-[0.08em] text-accent uppercase">
                          {tip.tema}
                        </p>
                        <button
                          type="button"
                          onClick={() => remove(tip.id)}
                          aria-label={`Remover a dica de ${tip.tema} dos salvos`}
                          className="-mt-2.5 -mr-2.5 flex size-11 shrink-0 items-center justify-center rounded-full text-fg-subtle transition-colors duration-150 hover:text-danger"
                        >
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                          </svg>
                        </button>
                      </div>
                      <p className="text-[15px] leading-normal">{tip.dica}</p>
                      <p className="text-[13px] text-fg-subtle">Salva em {formatDayKey(savedOn)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          </MotionConfig>
        )}
      </dialog>
    </>
  )
}
