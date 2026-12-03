"use client"

import { AnimatePresence, MotionConfig, motion, useReducedMotion, type Transition } from "framer-motion"
import { useEffect, useId, useRef, useState } from "react"

type TopicHintProps = {
  /** "end" quando a lâmpada está na última coluna: o balão cresce para a esquerda e não sai da tela. */
  bubbleAlign: "center" | "end"
}

const autoCloseMs = 6000

// Um ciclo de 3,5 s: pisca e, logo depois, pula e acende juntos; a luz chega ao máximo no alto do
// pulo e apaga devagar depois que ela volta ao chão.
function ideaCycle(times: number[]): Transition {
  return { duration: 3.5, repeat: Infinity, ease: "easeInOut", times }
}
const blink = { animate: { scaleY: [1, 1, 0.1, 1, 1] }, transition: ideaCycle([0, 0.4, 0.43, 0.46, 1]) }
const hop = { animate: { y: [0, 0, -8, 0, 0] }, transition: ideaCycle([0, 0.56, 0.68, 0.8, 1]) }
const lightTimes = [0, 0.56, 0.68, 0.8, 0.95, 1]
const glowLight = { animate: { opacity: [0, 0, 1, 1, 0, 0] }, transition: ideaCycle(lightTimes) }
const glassLight = { animate: { opacity: [0, 0, 0.35, 0.35, 0, 0] }, transition: ideaCycle(lightTimes) }

// O vidro: desenhado com o degradê e, por cima, em branco quando a lâmpada acende.
const glassPath = "M50 10a28 28 0 0 1 16 51q-4 3-4 8v2H38v-2q0-5-4-8A28 28 0 0 1 50 10z"

// Escala a partir do centro do próprio desenho, como no StreakFlame.
const fromCenter = { transformBox: "fill-box", originX: 0.5, originY: 0.5 } as const

export function TopicHint({ bubbleAlign }: TopicHintProps) {
  const [open, setOpen] = useState(false)
  const bubbleId = useId()
  // O MotionConfig só para deslocamentos (o pulo); a piscada e o acender param aqui.
  const reduceMotion = useReducedMotion()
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
          <motion.span className="relative block size-18" {...hop}>
            {/* Brilho atrás da lâmpada, como o da chama: aparece quando ela acende. Irmão do desenho,
                então o opacity animado não afeta mais nada. */}
            {reduceMotion ? null : (
              <motion.span
                aria-hidden="true"
                className="absolute -inset-4 rounded-full bg-accent/30 blur-lg"
                initial={{ opacity: 0 }}
                {...glowLight}
              />
            )}
            <svg width="72" height="72" viewBox="0 0 100 100" aria-hidden="true" className="relative">
              <defs>
                <radialGradient id="topicHintGlass" cx="38%" cy="30%" r="75%">
                  <stop offset="0" stopColor="#d4c8f8" />
                  <stop offset="1" stopColor="#9a82e2" />
                </radialGradient>
                <radialGradient id="topicHintBase" cx="40%" cy="30%" r="80%">
                  <stop offset="0" stopColor="#8f78d9" />
                  <stop offset="1" stopColor="#5f469d" />
                </radialGradient>
              </defs>
              <path
                d={glassPath}
                fill="url(#topicHintGlass)"
              />
              <ellipse cx="38" cy="26" rx="9" ry="5" fill="#fff" opacity=".3" transform="rotate(-25 38 26)" />
              {reduceMotion ? null : (
                <motion.path
                  d={glassPath}
                  fill="#fff"
                  initial={{ opacity: 0 }}
                  {...glassLight}
                />
              )}
              <motion.g style={fromCenter} {...(reduceMotion ? {} : blink)}>
                <ellipse cx="42" cy="38" rx="3.5" ry="4" fill="#1c1a24" />
                <ellipse cx="58" cy="38" rx="3.5" ry="4" fill="#1c1a24" />
                <circle cx="43.3" cy="36.5" r="1.3" fill="#fff" />
                <circle cx="59.3" cy="36.5" r="1.3" fill="#fff" />
              </motion.g>
              <ellipse cx="35" cy="46" rx="4.5" ry="2.5" fill="#f0a97a" opacity=".45" />
              <ellipse cx="65" cy="46" rx="4.5" ry="2.5" fill="#f0a97a" opacity=".45" />
              <path d="M46 47q4 3.5 8 0" stroke="#1c1a24" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <rect x="36" y="71" width="28" height="9" rx="3.5" fill="url(#topicHintBase)" />
              <rect x="38" y="80" width="24" height="8" rx="3.5" fill="url(#topicHintBase)" />
              <rect x="44" y="88" width="12" height="5" rx="2.5" fill="#5f469d" />
              <ellipse cx="44" cy="74" rx="4" ry="1.6" fill="#fff" opacity=".18" />
            </svg>
          </motion.span>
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
                <b className="font-semibold text-accent">Dica:</b> clique em um tema para começar um treino só dele.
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
