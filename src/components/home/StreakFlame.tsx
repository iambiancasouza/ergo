"use client"

import { MotionConfig, motion } from "framer-motion"

import { markFlameLit, useFlameIgnition } from "@/hooks/useFlameIgnition"

type StreakFlameProps = {
  streak: number
  trainedToday: boolean
  /** Hoje (yyyy-MM-dd, no fuso da pessoa): a animação de acender aparece uma vez por dia. */
  today: string
}

const outerFlame = "M12 2c1.5 3.5 6 6 6 11.5a6 6 0 0 1-12 0c0-2.5 1.2-4.3 2.6-5.6.1 2.2 1.1 3.6 2.4 3.6 0-3.6-.8-6.4 1-9.5z"
const innerFlame =
  "M12 21a3 3 0 0 1-3-3c0-1.6 1-2.8 2.2-3.8.2 1.2.8 1.9 1.6 1.9 0-1.2.6-2.4 1.6-3.3.4 1.4.6 2.4.6 3.5a3 3 0 0 1-3 2.7z"

// Base do desenho (não o centro) fica parada: a chama cresce e tremula para cima.
const fromBase = { transformBox: "fill-box", originX: 0.5, originY: 1 } as const

export function StreakFlame({ streak, trainedToday, today }: StreakFlameProps) {
  const ignite = useFlameIgnition(trainedToday, today)
  const days = streak === 1 ? "1 dia seguido" : `${streak} dias seguidos`

  return (
    <MotionConfig reducedMotion="user">
      <p className="flex shrink-0 items-center gap-0.5">
        <span className="sr-only">
          {days}, {trainedToday ? "treino de hoje feito" : "falta o treino de hoje"}
        </span>

        <span className="relative flex size-11 items-center justify-center">
          {trainedToday ? <span aria-hidden="true" className="absolute inset-0 rounded-full bg-danger/25 blur-md" /> : null}

          {ignite ? (
            // O brilho é irmão da chama (não um ancestral), então o opacity animado não afeta mais nada.
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-danger/45"
              initial={{ scale: 0.3, opacity: 0.9 }}
              animate={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.45 }}
            />
          ) : null}

          <motion.svg
            width="38"
            height="38"
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="relative"
            style={{ originY: 1 }}
            initial={ignite ? { scale: 0.2, y: 4 } : false}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 13, delay: 0.35 }}
            onAnimationComplete={ignite ? () => markFlameLit(today) : undefined}
          >
            {trainedToday ? (
              <>
                <motion.path
                  d={outerFlame}
                  className="fill-danger"
                  style={fromBase}
                  animate={{ scaleY: [1, 1.04, 0.98, 1.02, 1], scaleX: [1, 0.98, 1.02, 0.99, 1] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.path
                  d={innerFlame}
                  className="fill-[color-mix(in_srgb,var(--color-danger)_35%,white)]"
                  style={fromBase}
                  animate={{ scaleY: [1, 1.14, 0.92, 1.08, 1], scaleX: [1, 0.92, 1.05, 0.96, 1] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                />
              </>
            ) : (
              <path d={outerFlame} className="fill-white/8 stroke-fg-subtle" strokeWidth={1.6} strokeLinejoin="round" />
            )}
          </motion.svg>
        </span>

        {trainedToday ? (
          // Entra quando a chama termina de crescer, como se fosse acesa por ela.
          <motion.span
            aria-hidden="true"
            className="text-xl font-medium text-danger tabular-nums"
            initial={ignite ? { opacity: 0, x: -6 } : false}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: "easeOut", delay: 0.65 }}
          >
            {streak}
          </motion.span>
        ) : null}
      </p>
    </MotionConfig>
  )
}
