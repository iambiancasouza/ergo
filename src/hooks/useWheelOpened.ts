"use client"

import { useSyncExternalStore } from "react"

/** Marca no navegador de que a pessoa já abriu a roleta: depois disso, o anel de convite da linha "Sortear um tema" do Início não aparece mais. */
const openedKey = "ergo:wheelOpened"

// O evento "storage" só chega às outras abas; nesta, quem abre avisa os componentes por aqui.
const listeners = new Set<() => void>()

function hasOpenedBefore() {
  try {
    return localStorage.getItem(openedKey) === "1"
  } catch {
    return true // Sem acesso ao armazenamento (ex.: navegação privada antiga): sem anel.
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  window.addEventListener("storage", onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener("storage", onChange)
  }
}

export function markWheelOpened() {
  try {
    localStorage.setItem(openedKey, "1")
  } catch {
    // Sem armazenamento: o anel continua nas próximas visitas.
  }
  listeners.forEach((onChange) => onChange())
}

/** Se a pessoa já abriu a roleta alguma vez. No servidor responde "sim": o HTML vem sem anel e só o navegador de quem nunca abriu o acende. */
export function useWheelOpened() {
  return useSyncExternalStore(subscribe, hasOpenedBefore, () => true)
}
