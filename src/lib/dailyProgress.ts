export type DailyAttempt = {
  questionId: string
  isCorrect: boolean
  timeMs: number
  answeredAt: string
  difficulty: number
}

export type DailySessionRow = {
  id: string
  /** Dia (yyyy-MM-dd, no fuso da pessoa) em que o treino começou. */
  startedDay: string
  finished: boolean
  attempts: DailyAttempt[]
}

export type DailyProgress =
  | { status: "notStarted" }
  | { status: "inProgress"; sessionId: string; answered: DailyAttempt[] }
  | {
      status: "done"
      sessionId: string
      /** Acerto (true) ou erro (false) de cada questão, na ordem em que foram respondidas. */
      results: boolean[]
      correct: number
      averageMs: number
    }

function byAnswerTime(attempts: DailyAttempt[]): DailyAttempt[] {
  return [...attempts].sort((a, b) => Date.parse(a.answeredAt) - Date.parse(b.answeredAt))
}

export function completedDaily(session: DailySessionRow): DailyProgress {
  const attempts = byAnswerTime(session.attempts)
  const totalMs = attempts.reduce((sum, attempt) => sum + attempt.timeMs, 0)
  return {
    status: "done",
    sessionId: session.id,
    results: attempts.map((attempt) => attempt.isCorrect),
    correct: attempts.filter((attempt) => attempt.isCorrect).length,
    averageMs: attempts.length > 0 ? Math.round(totalMs / attempts.length) : 0,
  }
}

/** Estado do treino do dia a partir da sessão "daily" mais recente. Um treino de ontem que ficou pela metade não conta: hoje começa outro. */
export function dailyProgress(session: DailySessionRow | null, today: string): DailyProgress {
  if (!session || session.startedDay !== today || session.attempts.length === 0) return { status: "notStarted" }
  if (session.finished) return completedDaily(session)
  return { status: "inProgress", sessionId: session.id, answered: byAnswerTime(session.attempts) }
}
