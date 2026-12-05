"use client"

import { AnimatePresence, MotionConfig, motion } from "framer-motion"
import { useEffect, useId, useRef, useState } from "react"

import { Bulb } from "@/components/ui/Bulb"

type TopicHintProps = {
  /** "end" quando a lâmpada está na última coluna: o balão cresce para a esquerda e não sai da tela. */
  bubbleAlign: "center" | "end"
}

const autoCloseMs = 6000

export function TopicHint({ bubbleAlign }: TopicHintProps) {
  const [open, setOpen] = useState(false)
  const bubbleId = useId()
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const timer = setTimeout(() => setOpen(false), autoCloseMs)
    function closeOnOutsideTouch(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", closeOnOutsideTouch)
    document.addEventListener("keydown", closeOnEscape)

    return () => {
      clearTimeout(timer)
      document.removeEventListener("pointerdown", closeOnOutsideTouch)
      document.removeEventListener("keydown", closeOnEscape)
    }
  }, [open])

  const position = bubbleAlign === "end" ? "right-0" : "left-1/2 -translate-x-1/2"
  const tailPosition = bubbleAlign === "end" ? "right-7.5" : "left-1/2 -ml-1.5"

  return (
    <MotionConfig reducedMotion="user">
      <div ref={rootRef} className="relative">
        <button
          type="button"
          aria-label="Dica"
          aria-expanded={open}
          aria-controls={bubbleId}
          onClick={() => setOpen((current) => !current)}
          className="relative flex size-18 items-end justify-center"
        >
          <Bulb size={72} animated />
        </button>

        {/* A posição fica neste div; o Framer Motion anima o transform do balão, dentro dele. */}
        <div id={bubbleId} className={`absolute bottom-full z-10 mb-2 ${position}`}>
          <AnimatePresence>
            {open ? (
              <motion.p
                className="relative w-52 rounded-2xl border border-white/10 bg-bubble-base px-3.5 py-2.5 text-[13px] leading-snug text-fg-muted shadow-[0_8px_24px_rgb(0_0_0/0.35)]"
                style={{ originY: 1 }}
                initial={{ opacity: 0, y: 6, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.97 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <b className="font-semibold text-accent">Dica:</b> Toque em um tema para começar um treino só dele.
                {/* Mesma ponta do balão do Ergo, virada para baixo. */}
                <svg
                  aria-hidden="true"
                  width="13"
                  height="8"
                  viewBox="0 0 13 8"
                  className={`absolute -bottom-1.75 ${tailPosition}`}
                >
                  <path d="M0 0 H13 L6.5 7 Z" className="fill-bubble-base" />
                  <path d="M0 0 L6.5 7 L13 0" className="fill-none stroke-white/10" />
                </svg>
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  )
}
