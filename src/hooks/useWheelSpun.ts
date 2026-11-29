"use client";

import { useSyncExternalStore } from "react";

// Marca no navegador de que a pessoa já girou a roleta: depois disso, os anéis de convite (na roleta
// e na linha "Sortear um tema" do Início) não aparecem mais.
const spunKey = "ergo:wheelSpun";

// O evento "storage" só chega às outras abas; nesta, quem gira avisa os componentes por aqui.
const listeners = new Set<() => void>();

function hasSpunBefore() {
  try {
    return localStorage.getItem(spunKey) === "1";
  } catch {
    return true; // Sem acesso ao armazenamento (ex.: navegação privada antiga): sem anel.
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function markWheelSpun() {
  try {
    localStorage.setItem(spunKey, "1");
  } catch {
    // Sem armazenamento: o anel continua nas próximas visitas.
  }
  listeners.forEach((onChange) => onChange());
}

/** Se a pessoa já girou a roleta alguma vez. No servidor responde "sim": o HTML vem sem anel e só o navegador de quem nunca girou o acende. */
export function useWheelSpun() {
  return useSyncExternalStore(subscribe, hasSpunBefore, () => true);
}
