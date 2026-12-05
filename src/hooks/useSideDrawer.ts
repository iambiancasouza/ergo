import { useLayoutEffect, useRef, useState, type MouseEvent, type SyntheticEvent } from "react"

type DrawerState = "closed" | "open" | "closing"

export function useSideDrawer() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [state, setState] = useState<DrawerState>("closed")

  // Quando o Next esconde a página (Activity), a limpeza fecha o modal: quem volta não o encontra aberto.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    return () => {
      dialog?.close()
      setState("closed")
    }
  }, [])

  function open() {
    dialogRef.current?.showModal()
    setState("open")
  }

  // Fecha em duas etapas: o painel volta para a direita e só então o <dialog> sai da tela.
  function close() {
    setState((current) => (current === "open" ? "closing" : current))
  }

  const closing = state === "closing"

  const dialogProps = {
    ref: dialogRef,
    "data-closing": closing ? "" : undefined,
    onCancel(event: SyntheticEvent<HTMLDialogElement>) {
      event.preventDefault()
      close()
    },
    onClick(event: MouseEvent<HTMLDialogElement>) {
      if (event.target === event.currentTarget) close()
    },
  }

  const panelProps = {
    initial: { x: "100%" },
    animate: { x: closing ? "100%" : 0 },
    transition: { duration: closing ? 0.3 : 0.45, ease: [0.2, 0.8, 0.2, 1] as const },
    onAnimationComplete() {
      if (!closing) return
      dialogRef.current?.close()
      setState("closed")
    },
  }

  return { state, open, close, dialogProps, panelProps }
}
