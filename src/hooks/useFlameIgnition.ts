"use client"

import { useSyncExternalStore } from "react"

// Dia (yyyy-MM-dd) em que a pessoa já viu a chama acender: a animação de acender aparece uma vez
// por dia, na primeira visita ao Início depois do treino. Nas outras, a chama já está acesa.
const litDayKey = "ergo:flameLitDay"

const listeners = new Set<() => void>()

function readLitDay() {
  try {
    return localStorage.getItem(litDayKey)
  } catch {
    return null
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

export function markFlameLit(dayKey: string) {
  try {
    localStorage.setItem(litDayKey, dayKey)
  } catch {
    // Sem armazenamento: a chama acende de novo na próxima visita.
  }
  listeners.forEach((onChange) => onChange())
}

/** Se a chama deve acender agora (acesa hoje e ainda não vista acendendo). No servidor responde "não": o HTML vem com a chama já acesa. */
export function useFlameIgnition(lit: boolean, today: string) {
  return useSyncExternalStore(subscribe, () => lit && readLitDay() !== today, () => false)
}
