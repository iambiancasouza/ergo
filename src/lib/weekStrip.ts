import { addDays } from "@/lib/dayKey"

/** done: treinou · missed: passou sem treino · today: hoje, ainda sem treino · empty: futuro ou antes da conta */
type WeekDayState = "done" | "missed" | "today" | "empty"

export type WeekDay = {
  dayKey: string
  letter: string
  isToday: boolean
  state: WeekDayState
}

export type WeekStrip = {
  days: WeekDay[]
  trainedCount: number
}

const letters = ["S", "T", "Q", "Q", "S", "S", "D"]

// 0 = segunda … 6 = domingo. Em UTC só para ler o dia da semana da data, sem fuso no caminho.
function weekdayFromMonday(dayKey: string): number {
  const [year, month, day] = dayKey.split("-").map(Number)
  return (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7
}

/** A semana de hoje, de segunda a domingo. firstDay: dia em que a conta foi criada (antes dele, nada conta como falta). */
export function weekStrip(today: string, trainedDays: ReadonlySet<string>, firstDay: string | null): WeekStrip {
  const monday = addDays(today, -weekdayFromMonday(today))

  // Chaves yyyy-MM-dd ordenam como texto, então < e > comparam datas.
  const days = letters.map((letter, index): WeekDay => {
    const dayKey = addDays(monday, index)
    const isToday = dayKey === today
    let state: WeekDayState
    if (trainedDays.has(dayKey)) state = "done"
    else if (isToday) state = "today"
    else if (dayKey > today || (firstDay !== null && dayKey < firstDay)) state = "empty"
    else state = "missed"
    return { dayKey, letter, isToday, state }
  })

  return { days, trainedCount: days.filter((day) => day.state === "done").length }
}
