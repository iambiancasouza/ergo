import { addDays } from "@/lib/dayKey"

// Método das caixas (Leitner): dias até a próxima revisão em cada caixa (0 a 4).
const intervalDays = [1, 3, 7, 14, 30]
const lastBox = intervalDays.length - 1

type ReviewState = { box: number; dueDate: string }

/** Errou: caixa 0, volta amanhã. Acertou revisão vencida: sobe uma caixa (até a 4).
 *  Acertou questão nova ou revisão ainda não vencida: null (nada muda). */
export function scheduleNext(current: ReviewState | null, isCorrect: boolean, today: string): ReviewState | null {
  if (!isCorrect) return { box: 0, dueDate: addDays(today, intervalDays[0]) }
  if (current === null) return null
  // Chaves "yyyy-MM-dd" comparam certo como texto.
  if (current.dueDate > today) return null

  const box = Math.min(current.box + 1, lastBox)
  return { box, dueDate: addDays(today, intervalDays[box]) }
}
