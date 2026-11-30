const pillBase =
  "flex h-14 w-full items-center justify-center rounded-full border text-[15px] font-semibold transition-transform duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:brightness-75 disabled:saturate-50"

const primaryFill = "border-white/20 bg-bg bg-linear-to-b from-accent/40 via-accent/25 to-accent-deep/45 text-fg"

export const primaryButton = `${pillBase} ${primaryFill} shadow-[0_8px_24px_rgb(184_166_240/0.22),inset_0_1px_0_rgb(255_255_255/0.3)]`

// Sem o brilho de fora, para botões dentro de um balão: o brilho clarearia o fundo do balão e a
// setinha dele (desenhada por cima) ficaria com outra cor.
export const primaryButtonFlat = `${pillBase} ${primaryFill} shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]`

export const secondaryButton = `${pillBase} border-white/12 bg-surface text-accent shadow-[0_8px_24px_rgb(184_166_240/0.1),inset_0_1px_0_rgb(255_255_255/0.18)]`

export const googleButton = `${pillBase} gap-3 border-white/14 bg-surface-raised text-fg shadow-[0_6px_20px_rgb(0_0_0/0.25),inset_0_1px_0_rgb(255_255_255/0.16)]`

// 16 px no mínimo: abaixo disso, o Safari do iPhone amplia a tela sozinho ao tocar no campo.
export const inputClass =
  "h-12 w-full rounded-2xl border border-white/12 bg-surface px-4 text-base text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] outline-none transition-colors placeholder:text-fg-subtle focus:border-accent/60 focus:bg-surface-raised aria-invalid:border-danger/70"
