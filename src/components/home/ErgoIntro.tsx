"use client"

import {
  animate,
  motion,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type PanInfo,
} from "framer-motion"
import { useLayoutEffect, useRef, useState, type ReactNode } from "react"

import { introCards } from "@/components/home/ErgoIntroCards"
import { markErgoIntroSeen } from "@/hooks/useErgoIntroSeen"

// Quanto arrastar (px) para o card de trás chegar à frente, e a partir de quanto o gesto troca de card.
const pullDistance = 160
const swipeDistance = 70
const swipeVelocity = 500
// Constantes (não objetos novos a cada render): o efeito do card depende delas, e uma troca
// pararia a mola no meio.
const spring = { type: "spring", stiffness: 320, damping: 32 } as const
const instant = { duration: 0 } as const

// Posição de um card na pilha: 0 = na frente; 1, 2, 3 = atrás, um pouco à direita e menores.
function stackTransform(depth: number) {
  const d = Math.min(Math.max(depth, 0), 3)
  return `translateX(${d * 14}px) scale(${1 - d * 0.06})`
}

function stackBrightness(depth: number) {
  // Escurece os de trás com filtro, não com opacity (que viraria transparência e mostraria os outros cards).
  return depth <= 0 ? "none" : `brightness(${1 - Math.min(depth, 3) * 0.22})`
}

type StackCardProps = {
  children: ReactNode
  depth: number
  pull: MotionValue<number>
  canGoNext: boolean
  canGoPrevious: boolean
  onNext: () => void
  onPrevious: () => void
}

function StackCard({ children, depth, pull, canGoNext, canGoPrevious, onNext, onPrevious }: StackCardProps) {
  const reduceMotion = useReducedMotion()
  const transition = reduceMotion ? instant : spring
  const isFront = depth === 0

  // x: arraste do card da frente (e a saída para a esquerda). position: lugar na pilha, animado.
  const x = useMotionValue(0)
  const position = useMotionValue(depth)
  const previousDepth = useRef(depth)
  const rotate = useTransform(x, [-240, 0, 240], [-12, 0, 12])

  // Os de trás andam junto com o dedo: com o card da frente puxado até o fim, cada um sobe uma posição.
  const effectiveDepth = useTransform([position, pull], ([p, q]: number[]) => (depth >= 1 ? p - q : p))
  const transform = useTransform(effectiveDepth, stackTransform)
  const filter = useTransform(effectiveDepth, stackBrightness)

  // Antes da tela ser pintada: o "puxão" que o card já tinha vira parte da posição (o pai zera o
  // puxão logo depois), e só então a mola leva o card ao novo lugar. Assim nada pula.
  useLayoutEffect(() => {
    if (previousDepth.current === depth) return
    if (previousDepth.current >= 1) position.set(position.get() - pull.get())
    previousDepth.current = depth

    const animations = [animate(position, Math.max(depth, 0), transition)]
    animations.push(animate(x, depth < 0 ? -420 : 0, transition))
    return () => animations.forEach((animation) => animation.stop())
  }, [depth, position, pull, transition, x])

  function handleDrag(_: unknown, info: PanInfo) {
    if (canGoNext) pull.set(Math.min(Math.max(-info.offset.x / pullDistance, 0), 1))
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    const towardsLeft = info.offset.x < -swipeDistance || info.velocity.x < -swipeVelocity
    const towardsRight = info.offset.x > swipeDistance || info.velocity.x > swipeVelocity

    if (towardsLeft && canGoNext) return onNext()
    if (towardsRight && canGoPrevious) return onPrevious()
    animate(x, 0, transition)
    animate(pull, 0, transition)
  }

  return (
    <motion.div
      aria-hidden={!isFront}
      inert={!isFront}
      drag={isFront ? "x" : false}
      dragMomentum={false}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
      animate={{ opacity: depth < 0 || depth > 3 ? 0 : 1 }}
      transition={transition}
      style={{ x, rotate, zIndex: depth < 0 ? 30 + depth : 20 - depth }}
      className="absolute inset-x-0 top-1.5 h-88 origin-bottom cursor-grab touch-pan-y active:cursor-grabbing"
    >
      {/* O lugar na pilha fica numa camada de dentro: o x/rotate do arraste é do card de fora. */}
      <motion.div
        style={{ transform, filter }}
        className="relative size-full origin-bottom overflow-hidden rounded-[28px] border border-white/10 bg-surface-card text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_18px_40px_rgb(0_0_0/0.35),0_0_26px_rgb(184_166_240/0.42)]"
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

export function ErgoIntro() {
  const [index, setIndex] = useState(0)
  const pull = useMotionValue(0)
  const cards = introCards(markErgoIntroSeen)
  const last = cards.length - 1

  // Roda depois dos cards (efeitos dos filhos vêm antes): eles já guardaram o puxão na posição.
  useLayoutEffect(() => {
    pull.set(0)
  }, [index, pull])

  function goTo(target: number) {
    setIndex(Math.min(Math.max(target, 0), last))
  }

  return (
    <MotionConfig reducedMotion="user">
      <section aria-roledescription="carrossel" aria-label="O Ergo se apresenta" className="flex flex-col gap-1.5">
        {/* O card ocupa a largura da coluna, alinhado com os blocos de baixo. A faixa de fora vai um
            pouco além (para as beiradas dos cards de trás aparecerem) e corta só na horizontal,
            onde o card que sai voando passaria da tela. */}
        <div className="-mx-5 overflow-x-clip px-5 select-none">
          <div className="relative h-92.5">
            {cards.map((card, cardIndex) => (
              <StackCard
                key={cardIndex}
                depth={cardIndex - index}
                pull={pull}
                canGoNext={index < last}
                canGoPrevious={index > 0}
                onNext={() => goTo(index + 1)}
                onPrevious={() => goTo(index - 1)}
              >
                {card}
              </StackCard>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="w-14" />
          <div className="flex justify-center">
            {cards.map((_, dotIndex) => (
              <button
                key={dotIndex}
                type="button"
                aria-label={`Ir para a fala ${dotIndex + 1} de ${cards.length}`}
                aria-current={dotIndex === index ? "step" : undefined}
                onClick={() => goTo(dotIndex)}
                className="flex h-11 w-6.5 items-center justify-center"
              >
                <span
                  className={`h-2 rounded-full transition-[width,background-color] duration-300 ${
                    dotIndex === index ? "w-5 bg-accent" : "w-2 bg-white/22"
                  }`}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={markErgoIntroSeen}
            className="flex h-11 w-14 items-center justify-end text-sm font-medium text-fg-muted"
          >
            Pular
          </button>
        </div>
      </section>
    </MotionConfig>
  )
}
