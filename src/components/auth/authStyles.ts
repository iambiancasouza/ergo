const pillBase =
  "flex h-14 w-full items-center justify-center rounded-full border text-[15px] font-semibold transition-[translate,scale,box-shadow] duration-200 ease-out active:scale-[0.98] disabled:cursor-not-allowed disabled:brightness-75 disabled:saturate-50"

// Vidro opaco, como o utilitário glass: sem backdrop-filter, que quebra no Safari quando um ancestral
// anima opacity. O reflexo some antes do meio, onde fica o texto, para o branco manter 4,5:1.
const primaryFill =
  "border-white/28 bg-accent-deep bg-[linear-gradient(to_bottom,rgb(255_255_255/0.2),rgb(255_255_255/0.05)_42%,transparent_55%),linear-gradient(to_bottom,color-mix(in_srgb,var(--color-accent)_16%,var(--color-accent-deep)),color-mix(in_srgb,var(--color-accent-deep)_90%,var(--color-bg)))] text-white motion-safe:hover:not-disabled:-translate-y-0.5"

export const primaryButton = `${pillBase} ${primaryFill} shadow-[0_10px_30px_rgb(95_70_157/0.45),0_0_22px_rgb(184_166_240/0.18),inset_0_1px_0_rgb(255_255_255/0.5),inset_0_0_14px_rgb(184_166_240/0.22),inset_0_-8px_14px_-8px_rgb(184_166_240/0.5)] hover:not-disabled:shadow-[0_14px_36px_rgb(95_70_157/0.55),0_0_28px_rgb(184_166_240/0.26),inset_0_1px_0_rgb(255_255_255/0.5),inset_0_0_14px_rgb(184_166_240/0.22),inset_0_-8px_14px_-8px_rgb(184_166_240/0.5)]`

// Sem o brilho de fora, para botões dentro de um balão: o brilho clarearia o fundo do balão e a
// setinha dele (desenhada por cima) ficaria com outra cor.
export const primaryButtonFlat = `${pillBase} ${primaryFill} shadow-[inset_0_1px_0_rgb(255_255_255/0.5),inset_0_0_14px_rgb(184_166_240/0.22),inset_0_-8px_14px_-8px_rgb(184_166_240/0.5)]`

export const secondaryButton = `${pillBase} border-white/12 bg-surface text-accent shadow-[0_8px_24px_rgb(184_166_240/0.1),inset_0_1px_0_rgb(255_255_255/0.18)]`

export const googleButton = `${pillBase} gap-3 border-white/14 bg-surface-raised text-fg shadow-[0_6px_20px_rgb(0_0_0/0.25),inset_0_1px_0_rgb(255_255_255/0.16)]`

// 16 px no mínimo: abaixo disso, o Safari do iPhone amplia a tela sozinho ao tocar no campo.
export const inputClass =
  "h-12 w-full rounded-2xl border border-white/12 bg-surface px-4 text-base text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] outline-none transition-colors placeholder:text-fg-subtle focus:border-accent/60 focus:bg-surface-raised aria-invalid:border-danger/70"
