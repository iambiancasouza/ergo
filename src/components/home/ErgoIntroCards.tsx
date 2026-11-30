import Link from "next/link"
import type { ReactNode } from "react"

import { primaryButtonFlat } from "@/components/auth/authStyles"
import { ErgoAvatar } from "@/components/ui/ErgoAvatar"

// Setinhas: o preenchimento começa 3 px dentro do balão e tapa a borda; o contorno começa na linha
// da borda (y = 3). Por isso o SVG fica 2 px para dentro (bottom = altura − 2).

const intervals = [
  { label: "1d", className: "border-danger/50 bg-danger/20" },
  { label: "3d", className: "border-accent/30 bg-accent/14" },
  { label: "7d", className: "border-accent/36 bg-accent/18" },
  { label: "14d", className: "border-accent/42 bg-accent/24" },
  { label: "30d", className: "border-success/50 bg-success/20" },
]

const confetti = [
  "top-3.5 left-6.5 h-1 w-2.5 rotate-30 rounded-xs bg-success",
  "top-7.5 right-5.5 h-1 w-2.5 -rotate-40 rounded-xs bg-danger",
  "top-59 left-10 h-1 w-2.5 rotate-60 rounded-xs bg-accent",
  "top-64.5 right-11.5 h-1 w-2.5 -rotate-20 rounded-xs bg-success",
  "top-54 right-17.5 size-1.5 rounded-full bg-danger",
  "top-73 left-17.5 size-1.5 rounded-full bg-accent",
]

function WaveCard() {
  return (
    <>
      <div className="absolute top-5 right-4 w-[72%] rounded-[30px] border border-accent/35 bg-bubble-accent px-[18px] py-4">
        <p className="mb-1 text-xl font-semibold tracking-[-0.02em]">Oi, eu sou o Ergo!</p>
        <p className="text-sm leading-[1.45]">
          Meu nome vem do latim e quer dizer “portanto”, aquele ∴ das conclusões. Vou te ajudar a treinar raciocínio lógico.
        </p>
        <svg aria-hidden="true" width="44" height="29" viewBox="0 0 44 29" className="absolute -bottom-6.75 left-4.5">
          <path d="M14 0 H34 V3 Q24 21 0 29 Q10 19 14 3 Z" className="fill-bubble-accent" />
          <path d="M14 3 Q10 19 0 29 Q24 21 34 3" className="fill-none stroke-accent/35" />
        </svg>
      </div>
      <ErgoAvatar expression="acenando" width={124} className="absolute bottom-2.5 left-1" />
    </>
  )
}

function FocusCard() {
  return (
    <>
      <div className="absolute top-7 left-[18px] flex w-[66%] -rotate-[2.5deg] flex-col gap-3 rounded-[10px] border border-white/16 bg-bubble-neutral px-4 py-3.5">
        <span className="self-start rounded-md bg-accent/18 px-2 py-0.5 text-[11px] font-semibold tracking-[0.08em] text-accent uppercase">
          Foco
        </span>
        <p className="text-sm leading-[1.45]">
          Cada questão tem cinco alternativas e um cronômetro. A ideia é responder em até 1m30, com calma e sem travar.
        </p>
        {/* Ilustração do cronômetro, não o tempo de verdade. */}
        <div aria-hidden="true" className="flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-[62%] rounded-full bg-accent" />
          </div>
          <span className="text-xs font-medium text-fg-muted tabular-nums">0:56</span>
        </div>
        <svg aria-hidden="true" width="28" height="25" viewBox="0 0 28 25" className="absolute right-5.5 -bottom-5.75">
          <path d="M0 0 H18 V3 L26 24 L0 3 Z" className="fill-bubble-neutral" />
          <path d="M0 3 L26 24 L18 3" className="fill-none stroke-white/16" />
        </svg>
      </div>
      <ErgoAvatar expression="focado" width={130} className="absolute right-0.5 bottom-2.5" />
    </>
  )
}

function ThinkCard() {
  return (
    <>
      <div className="absolute inset-x-5 top-[22px] rounded-[46%_54%_50%_50%/58%_52%_48%_42%] border border-dashed border-white/24 bg-bubble-neutral px-[30px] pt-[26px] pb-7 text-center">
        <p className="text-sm leading-normal">
          Depois que você responde, eu mostro o caminho <b className="font-semibold text-accent">passo a passo</b>. Acertando ou errando,
          você entende o porquê.
        </p>
      </div>
      <span aria-hidden="true" className="absolute top-[186px] left-[calc(50%+18px)] size-4 rounded-full border border-dashed border-white/24 bg-bubble-neutral" />
      <span aria-hidden="true" className="absolute top-[208px] left-[calc(50%+8px)] size-[9px] rounded-full border border-dashed border-white/24 bg-bubble-neutral" />
      <ErgoAvatar expression="pensando" width={124} className="absolute bottom-2 left-1/2 -translate-x-1/2" />
    </>
  )
}

function ReviewCard() {
  return (
    <>
      <span aria-hidden="true" className="absolute top-3.5 left-5.5 -rotate-14 text-[40px] font-semibold text-danger">
        ?
      </span>
      <span aria-hidden="true" className="absolute top-15.5 left-10 rotate-10 text-xl font-semibold text-danger/55">
        ?
      </span>
      <div className="absolute top-[26px] right-3.5 flex w-[72%] rotate-[2.5deg] flex-col gap-2.5 rounded-[26px_32px_20px_28px] border border-danger/35 bg-bubble-danger px-4 py-3.5">
        <p className="text-sm leading-[1.45]">
          <b className="font-semibold">Errou? Sem problema.</b> A questão volta amanhã, e a cada acerto demora mais pra voltar, até você
          dominar.
        </p>
        <ol aria-label="A questão volta em 1, 3, 7, 14 e 30 dias" className="grid grid-cols-5 gap-1 text-center">
          {intervals.map((interval) => (
            <li
              key={interval.label}
              className={`flex h-6 items-center justify-center rounded-[7px] border text-[11px] font-medium ${interval.className}`}
            >
              {interval.label}
            </li>
          ))}
        </ol>
        <svg aria-hidden="true" width="30" height="27" viewBox="0 0 30 27" className="absolute -bottom-6.25 left-[26px]">
          <path d="M8 0 H26 V3 L0 26 L8 3 Z" className="fill-bubble-danger" />
          <path d="M8 3 L0 26 L26 3" className="fill-none stroke-danger/35" />
        </svg>
      </div>
      <ErgoAvatar expression="confuso" width={124} className="absolute bottom-2 left-2.5" />
    </>
  )
}

function DailyCardIntro({ onStart }: { onStart: () => void }) {
  return (
    <>
      {confetti.map((className) => (
        <span key={className} aria-hidden="true" className={`absolute ${className}`} />
      ))}
      <div className="absolute inset-x-[22px] top-6 flex -rotate-2 flex-col gap-3 rounded-3xl border border-success/35 bg-bubble-success px-4 py-3.5">
        <p className="text-sm leading-[1.45]">
          Todo dia eu monto <b className="font-semibold text-success">10 questões</b> pra você: primeiro as revisões, depois o tema em que você
          está mais fraco. Bora?
        </p>
        <Link href="/training/daily" onClick={onStart} className={`${primaryButtonFlat} h-11 text-sm`}>
          Começar o treino do dia
        </Link>
        <svg aria-hidden="true" width="26" height="21" viewBox="0 0 26 21" className="absolute -bottom-4.75 left-1/2 -ml-3.25">
          <path d="M0 0 H26 V3 L13 20 L0 3 Z" className="fill-bubble-success" />
          <path d="M0 3 L13 20 L26 3" className="fill-none stroke-success/35" />
        </svg>
      </div>
      <ErgoAvatar expression="comemorando" width={120} className="absolute bottom-1.5 left-1/2 -translate-x-1/2" />
    </>
  )
}

export function introCards(onStart: () => void): ReactNode[] {
  return [
    <WaveCard key="wave" />,
    <FocusCard key="focus" />,
    <ThinkCard key="think" />,
    <ReviewCard key="review" />,
    <DailyCardIntro key="daily" onStart={onStart} />,
  ]
}
