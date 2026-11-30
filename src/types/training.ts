export type TrainingQuestion = {
  id: string
  statement: string
  premises: string[] | null
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
  /** 1 (fácil) a 3 (difícil). */
  difficulty: number
  /** Só no treino do dia, que mistura temas. */
  topicName?: string
}

export type TopicTraining = {
  topic: { id: number; name: string }
  questions: TrainingQuestion[]
}

// Para onde vão as respostas: um treino por tema, a revisão dos erros de uma sessão ou o treino do dia.
export type SessionTarget = { kind: "topic"; topicId: number } | { kind: "review" } | { kind: "daily" }

export type TrainingAnswer = {
  questionId: string
  chosenIndex: number
  isCorrect: boolean
  timeMs: number
}

/** Treino do dia começado antes: as respostas seguintes vão para a mesma sessão. */
export type TrainingResume = {
  sessionId: string
  /** Dificuldade das questões já respondidas, para a barra do cabeçalho mostrar o treino inteiro. */
  answeredDifficulties: number[]
}
