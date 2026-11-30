"use client"

import { useSyncExternalStore } from "react"

// Marca no navegador de que a pessoa já passou pela apresentação do Ergo (chegou ao fim, pulou ou
// começou o treino por ela): depois disso, o Início mostra só o balão curto.
const seenKey = "ergo:introSeen"

// O evento "storage" só chega às outras abas; nesta, quem marca avisa os componentes por aqui.
const listeners = new Set<() => void>()

function hasSeenIntro() {
  try {
    return localStorage.getItem(seenKey) === "1"
  } catch {
    return true // Sem acesso ao armazenamento: melhor o balão curto que a apresentação toda vez.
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

export function markErgoIntroSeen() {
  try {
    localStorage.setItem(seenKey, "1")
  } catch {
    // Sem armazenamento: a apresentação volta na próxima visita.
  }
  listeners.forEach((onChange) => onChange())
}

/** Se a pessoa já viu a apresentação. No servidor responde "sim": o HTML vem com o balão curto (o caso mais comum) e só o navegador de quem nunca viu troca pela apresentação. */
export function useErgoIntroSeen() {
  return useSyncExternalStore(subscribe, hasSeenIntro, () => true)
}
