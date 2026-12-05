"use client"

import { MotionConfig, motion } from "framer-motion"

import { TopicWheel } from "@/components/home/TopicWheel"
import { Sparkles } from "@/components/layout/Sparkles"
import { useSideDrawer } from "@/hooks/useSideDrawer"
import { markWheelOpened, useWheelOpened } from "@/hooks/useWheelOpened"

type WheelTopic = { slug: string; name: string }

export function WheelSheet({ topics }: { topics: WheelTopic[] }) {
  const { state, open, close, dialogProps, panelProps } = useSideDrawer()
  const showHint = !useWheelOpened()

  function openWheel() {
    markWheelOpened()
    open()
  }

  return (
    <>
      <button
        type="button"
        onClick={openWheel}
        aria-haspopup="dialog"
        className="order-first mb-2 flex h-14 w-full items-center gap-3.5 rounded-full border border-accent/35 bg-surface bg-linear-to-r from-accent/16 to-transparent pr-5 pl-3 text-left shadow-[0_10px_36px_rgb(184_166_240/0.32),inset_0_1px_0_rgb(255_255_255/0.2)] transition-transform duration-150 active:scale-[0.98] md:order-0 md:mb-0 md:h-16 md:px-4"
      >
        <span className="relative flex size-8 shrink-0 items-center justify-center text-accent">
          {showHint ? (
            <span aria-hidden="true" className="wheel-pulse absolute inset-0 rounded-full border-2 border-accent" />
          ) : null}
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="13" r="8" />
            <path d="M12 5v16M5.07 9l13.86 8M5.07 17l13.86-8" />
            <circle cx="12" cy="13" r="2" fill="currentColor" />
            <path d="M10 1.5h4L12 4.5z" fill="currentColor" />
          </svg>
        </span>
        <span className="min-w-0 flex-1 font-semibold">Sortear um tema</span>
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
        aria-label="Sortear um tema"
        className="wheel-sheet side-drawer m-0 ml-auto h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-0 text-fg backdrop:bg-black/70 backdrop:backdrop-blur-sm md:max-w-md"
      >
        {state === "closed" ? null : (
          <MotionConfig reducedMotion="user">
            <motion.div
              {...panelProps}
              className="relative isolate flex h-full flex-col items-center justify-center bg-bg px-6 pt-[calc(4rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))] md:border-l md:border-glass-border md:px-8"
            >
              {/* As mesmas estrelas do fundo do app: o fundo opaco do modal cobriria as de trás. */}
              <Sparkles contained />
              <button
                type="button"
                onClick={close}
                aria-label="Fechar"
                className="absolute top-[calc(0.5rem+env(safe-area-inset-top))] right-2 flex size-11 items-center justify-center rounded-full text-fg-muted"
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
              {/* O giro é o próprio sorteio: fica de fora do movimento reduzido do modal (senão a
                  roleta pularia direto para o resultado, sem girar). */}
              <MotionConfig reducedMotion="never">
                <TopicWheel topics={topics} />
              </MotionConfig>
            </motion.div>
          </MotionConfig>
        )}
      </dialog>
    </>
  )
}
