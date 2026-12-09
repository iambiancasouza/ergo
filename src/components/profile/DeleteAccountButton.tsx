"use client"

import { useActionState, useLayoutEffect, useRef, useState, type MouseEvent } from "react"

import { deleteAccount, type DeleteAccountState } from "@/app/actions/auth"
import { inputClass, secondaryButton } from "@/components/auth/authStyles"
import { deleteConfirmationWord, isDeleteConfirmed } from "@/lib/deleteConfirmation"

const initialState: DeleteAccountState = {}

const dangerButton =
  "flex h-14 w-full cursor-pointer items-center justify-center rounded-full border border-danger/40 bg-surface-danger text-[15px] font-semibold text-danger disabled:cursor-not-allowed disabled:opacity-50"

export function DeleteAccountButton() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [confirmation, setConfirmation] = useState("")
  const [state, formAction, isPending] = useActionState(deleteAccount, initialState)

  // O Next esconde a página sem desmontá-la ao navegar: um <dialog> aberto ficaria por cima da próxima.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    return () => dialog?.close()
  }, [])

  function open() {
    setConfirmation("")
    dialogRef.current?.showModal()
  }

  function close() {
    if (!isPending) dialogRef.current?.close()
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) close()
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 text-sm font-medium text-danger"
      >
        <TrashIcon />
        Excluir minha conta
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="deleteAccountTitle"
        onClick={closeOnBackdrop}
        onCancel={(event) => {
          if (isPending) event.preventDefault()
        }}
        className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-[28px] border border-white/14 bg-surface p-0 text-fg shadow-[0_20px_50px_rgb(0_0_0/0.45),inset_0_1px_0_rgb(255_255_255/0.2)] backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        <form action={formAction} className="flex flex-col gap-4 p-6">
          <h2 id="deleteAccountTitle" className="text-xl font-semibold tracking-[-0.02em]">
            Excluir sua conta?
          </h2>
          <p className="leading-relaxed text-fg-muted">
            Isso apaga para sempre as suas respostas, estatísticas, sequência, dicas salvas e foto. Não dá para desfazer.
          </p>

          <label className="flex flex-col gap-2 text-sm text-fg-muted">
            <span>
              Digite <strong className="font-semibold text-fg">{deleteConfirmationWord}</strong> para confirmar
            </span>
            <input
              name="confirmation"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              className={inputClass}
            />
          </label>

          {state.error ? (
            <p role="alert" className="text-sm text-danger">
              {state.error}
            </p>
          ) : null}

          <div className="flex flex-col gap-3 pt-1">
            <button type="submit" disabled={!isDeleteConfirmed(confirmation) || isPending} className={dangerButton}>
              {isPending ? "Excluindo…" : "Excluir conta"}
            </button>
            <button type="button" onClick={close} disabled={isPending} className={secondaryButton}>
              Cancelar
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}

function TrashIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  )
}
