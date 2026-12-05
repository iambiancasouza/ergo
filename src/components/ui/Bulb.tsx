"use client"

import { motion, useReducedMotion, type Transition } from "framer-motion"
import { useId } from "react"

type BulbProps = {
  /** Largura e altura em px. */
  size: number
  /** Pisca, pula e acende em ciclo, com o halo atrás. */
  animated?: boolean
}

// Um ciclo de 3,5 s: pisca e, logo depois, pula e acende juntos; a luz chega ao máximo no alto do
// pulo e apaga devagar depois que ela volta ao chão.
function ideaCycle(times: number[]): Transition {
  return { duration: 3.5, repeat: Infinity, ease: "easeInOut", times }
}
const lightTimes = [0, 0.56, 0.68, 0.8, 0.95, 1]
const hopTimes = [0, 0.56, 0.68, 0.8, 1]
const blink = { animate: { scaleY: [1, 1, 0.1, 1, 1] }, transition: ideaCycle([0, 0.4, 0.43, 0.46, 1]) }
const haloLight = { animate: { opacity: [0, 0, 1, 1, 0, 0] }, transition: ideaCycle(lightTimes) }
const glassLight = { animate: { opacity: [0, 0, 0.35, 0.35, 0, 0] }, transition: ideaCycle(lightTimes) }

// O vidro: desenhado com o degradê e, por cima, em branco quando a lâmpada acende.
const glassPath = "M50 10a28 28 0 0 1 16 51q-4 3-4 8v2H38v-2q0-5-4-8A28 28 0 0 1 50 10z"

// Escala a partir do centro do próprio desenho, como no StreakFlame.
const fromCenter = { transformBox: "fill-box", originX: 0.5, originY: 0.5 } as const

// Decorativa: quem a usa diz em texto do que se trata. O halo passa 22% da borda de cada lado.
export function Bulb({ size, animated = false }: BulbProps) {
  // Duas lâmpadas na mesma página não podem dividir os ids dos degradês.
  const id = useId()
  const reduceMotion = useReducedMotion()
  const moving = animated && !reduceMotion

  // O pulo é 11% da altura: 8 px na lâmpada de 72 px do Placar.
  const hop = { animate: { y: [0, 0, -size * 0.11, 0, 0] }, transition: ideaCycle(hopTimes) }

  return (
    <motion.span
      aria-hidden="true"
      className="relative block shrink-0"
      style={{ width: size, height: size }}
      {...(moving ? hop : {})}
    >
      {/* Brilho atrás da lâmpada, como o da chama: aparece quando ela acende. */}
      {moving ? (
        <motion.span className="absolute -inset-[22%] rounded-full bg-accent/30 blur-lg" initial={{ opacity: 0 }} {...haloLight} />
      ) : null}
      <svg width={size} height={size} viewBox="0 0 100 100" className="relative">
        <defs>
          <radialGradient id={`${id}glass`} cx="38%" cy="30%" r="75%">
            <stop offset="0" stopColor="#d4c8f8" />
            <stop offset="1" stopColor="#9a82e2" />
          </radialGradient>
          <radialGradient id={`${id}base`} cx="40%" cy="30%" r="80%">
            <stop offset="0" stopColor="#8f78d9" />
            <stop offset="1" stopColor="#5f469d" />
          </radialGradient>
        </defs>
        <path d={glassPath} fill={`url(#${id}glass)`} />
        <ellipse cx="38" cy="26" rx="9" ry="5" fill="#fff" opacity=".3" transform="rotate(-25 38 26)" />
        {moving ? <motion.path d={glassPath} fill="#fff" initial={{ opacity: 0 }} {...glassLight} /> : null}
        <motion.g style={fromCenter} {...(moving ? blink : {})}>
          <ellipse cx="42" cy="38" rx="3.5" ry="4" fill="#1c1a24" />
          <ellipse cx="58" cy="38" rx="3.5" ry="4" fill="#1c1a24" />
          <circle cx="43.3" cy="36.5" r="1.3" fill="#fff" />
          <circle cx="59.3" cy="36.5" r="1.3" fill="#fff" />
        </motion.g>
        <ellipse cx="35" cy="46" rx="4.5" ry="2.5" fill="#f0a97a" opacity=".45" />
        <ellipse cx="65" cy="46" rx="4.5" ry="2.5" fill="#f0a97a" opacity=".45" />
        <path d="M46 47q4 3.5 8 0" stroke="#1c1a24" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <rect x="36" y="71" width="28" height="9" rx="3.5" fill={`url(#${id}base)`} />
        <rect x="38" y="80" width="24" height="8" rx="3.5" fill={`url(#${id}base)`} />
        <rect x="44" y="88" width="12" height="5" rx="2.5" fill="#5f469d" />
        <ellipse cx="44" cy="74" rx="4" ry="1.6" fill="#fff" opacity=".18" />
      </svg>
    </motion.span>
  )
}
