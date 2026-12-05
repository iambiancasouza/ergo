"use client"

import Image from "next/image"
import { useRef, type ChangeEvent } from "react"

import { ErgoAvatar } from "@/components/ui/ErgoAvatar"
import { useAvatarUpload } from "@/hooks/useAvatarUpload"

type ProfileCardProps = {
  name: string | null
  email: string | null
  /** Ex.: "26 de novembro de 2026". */
  joinedOn: string | null
  avatarUrl: string | null
}

const photoSize = 88

export function ProfileCard({ name, email, joinedOn, avatarUrl }: ProfileCardProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const { pending, error, upload, remove } = useAvatarUpload()

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // Limpa a escolha: escolher a mesma foto de novo dispara o change outra vez.
    event.target.value = ""
    if (file) upload(file)
  }

  return (
    <section aria-label="Sua conta" className="glass flex flex-col gap-4 rounded-3xl p-5">
      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={pending}
            aria-label={avatarUrl ? "Trocar foto do perfil" : "Escolher foto do perfil"}
            className="relative flex size-22 items-end justify-center overflow-hidden rounded-full border border-white/12 bg-surface-accent transition-transform duration-150 active:scale-[0.97] disabled:cursor-wait"
          >
            {avatarUrl ? (
              <Image src={avatarUrl} alt="" width={photoSize} height={photoSize} unoptimized className="size-full object-cover" />
            ) : (
              <ErgoAvatar expression="acenando" width={68} className="-mb-1.5" />
            )}
            {pending ? (
              <span className="absolute inset-0 flex items-center justify-center bg-bg/60">
                <span className="size-7 rounded-full border-2 border-white/25 border-t-accent motion-safe:animate-spin" />
                <span className="sr-only">Enviando a foto…</span>
              </span>
            ) : null}
          </button>
          {/* A câmera indica que dá para trocar; o toque vale para o círculo todo. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-0.5 -bottom-0.5 flex size-8 items-center justify-center rounded-full border-2 border-bg bg-accent-deep text-white"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
          </span>
          <input ref={inputRef} type="file" accept="image/*" onChange={handleChange} className="hidden" tabIndex={-1} />
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="truncate text-xl leading-tight font-semibold tracking-[-0.02em]">{name ?? "Sem nome"}</h2>
          {email ? <p className="truncate text-sm text-fg-muted">{email}</p> : null}
        </div>
      </div>

      {joinedOn || avatarUrl ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 border-t border-white/10 pt-3.5">
          {joinedOn ? <p className="text-sm text-fg-subtle">Está no Ergo desde: {joinedOn}</p> : null}
          {avatarUrl ? (
            <button
              type="button"
              onClick={remove}
              disabled={pending}
              className="-my-2.5 min-h-11 text-sm text-accent disabled:opacity-60"
            >
              Remover foto
            </button>
          ) : null}
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="-mt-1 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </section>
  )
}
