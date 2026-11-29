"use client";

import { MotionConfig, motion } from "framer-motion";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

import { TopicWheel } from "@/components/home/TopicWheel";
import { Sparkles } from "@/components/layout/Sparkles";
import { useWheelSpun } from "@/hooks/useWheelSpun";

type WheelTopic = { slug: string; name: string };

type SheetState = "closed" | "open" | "closing";

// Mesma largura do md: do Tailwind. Do tablet em diante, a folha só aparece no centro, sem subir.
const wideScreenQuery = "(min-width: 768px)";

function subscribeToWidth(onChange: () => void) {
  const media = window.matchMedia(wideScreenQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function isWideScreen() {
  return window.matchMedia(wideScreenQuery).matches;
}

export function WheelSheet({ topics }: { topics: WheelTopic[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<SheetState>("closed");
  const showHint = !useWheelSpun();
  // No servidor a folha está fechada, então o valor dele não aparece na tela.
  const wide = useSyncExternalStore(subscribeToWidth, isWideScreen, () => false);

  // Como a roleta: quando o Next esconde o Início (Activity), a limpeza fecha a folha. Quem volta
  // (ou saiu por "Treinar {tema}") não a encontra aberta.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      dialog?.close();
      setState("closed");
    };
  }, []);

  function open() {
    dialogRef.current?.showModal();
    setState("open");
  }

  // No celular, fecha em duas etapas: a folha desce e só então o <dialog> sai da tela.
  // Do tablet em diante, some na hora.
  function close() {
    if (wide) {
      dialogRef.current?.close();
      setState("closed");
      return;
    }
    setState((current) => (current === "open" ? "closing" : current));
  }

  function handleAnimationComplete() {
    if (state !== "closing") return;
    dialogRef.current?.close();
    setState("closed");
  }

  return (
    <>
      {/* Vidro com destaque (em vez do .glass): borda e fundo levemente lilás e um brilho mais forte
          atrás. No celular, pílula curta (do tamanho do texto) logo abaixo do cartão do treino do dia
          (order-first na coluna): longe da barra inferior e sem a mesma silhueta dela. Do tablet em
          diante, largura toda, embaixo dos números (lá não há barra inferior).
          Chama mais atenção que os cartões de números ao lado. */}
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        className="order-first mb-2 flex h-14 items-center gap-3.5 self-center rounded-full border border-accent/35 bg-surface bg-linear-to-r from-accent/16 to-transparent pr-5 pl-3 text-left shadow-[0_10px_36px_rgb(184_166_240/0.32),inset_0_1px_0_rgb(255_255_255/0.2)] transition-transform duration-150 active:scale-[0.98] md:order-0 md:mb-0 md:w-full md:self-auto md:h-16 md:px-4"
      >
        <span className="relative flex size-8 shrink-0 items-center justify-center text-accent">
          {/* O mesmo anel de convite da roleta, até o primeiro giro. */}
          {showHint ? (
            <span aria-hidden="true" className="wheel-pulse absolute inset-0 rounded-full border-2 border-accent" />
          ) : null}
          {/* Roleta: roda com seis fatias, centro e ponteiro no topo. */}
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

      {/* <dialog> nativo: o navegador cuida do foco, do Esc e do fundo escuro (que cobre a tela toda).
          No celular, a folha sobe de baixo até o topo e ocupa a tela, com a roleta no centro; do
          tablet em diante, aparece no meio da tela, do tamanho da roleta (h-fit: com altura
          automática, o <dialog> esticaria até a altura da tela e o painel ficaria preso no topo). */}
      <dialog
        ref={dialogRef}
        aria-label="Sortear um tema"
        onCancel={(event) => {
          event.preventDefault(); // Esc: desce a folha antes de fechar.
          close();
        }}
        onClick={(event) => {
          // Clique no fundo escuro chega ao próprio <dialog>, não ao painel.
          if (event.target === event.currentTarget) close();
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none border-0 bg-transparent p-0 text-fg backdrop:bg-black/70 backdrop:backdrop-blur-sm md:m-auto md:h-fit md:max-w-md"
      >
        {state === "closed" ? null : (
          <MotionConfig reducedMotion="user">
            <motion.div
              initial={wide ? false : { y: "100%" }}
              animate={{ y: state === "closing" ? "100%" : 0 }}
              transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
              onAnimationComplete={handleAnimationComplete}
              className="relative isolate flex h-full flex-col items-center justify-center bg-bg px-6 pt-[calc(4rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))] md:h-auto md:rounded-4xl md:border md:border-glass-border md:px-8 md:pt-14 md:pb-8"
            >
              {/* As mesmas estrelas do fundo do app: o fundo opaco da folha cobriria as de trás. */}
              <Sparkles contained />
              <button
                type="button"
                onClick={close}
                aria-label="Fechar"
                className="absolute top-[calc(0.5rem+env(safe-area-inset-top))] right-2 flex size-11 items-center justify-center rounded-full text-fg-muted md:top-2"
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
              {/* O giro é o próprio sorteio: fica de fora do movimento reduzido da folha (senão a
                  roleta pularia direto para o resultado, sem girar). */}
              <MotionConfig reducedMotion="never">
                <TopicWheel topics={topics} />
              </MotionConfig>
            </motion.div>
          </MotionConfig>
        )}
      </dialog>
    </>
  );
}
