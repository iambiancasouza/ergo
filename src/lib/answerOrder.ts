type AnsweredQuestion = {
  questionId: string
  /** Momento gravado pelo banco (timestamptz em ISO). */
  answeredAt: string
}

/** Ordem em que as questões foram respondidas; o id desempata para a ordem não variar entre leituras. */
export function compareAnswerOrder(a: AnsweredQuestion, b: AnsweredQuestion): number {
  return Date.parse(a.answeredAt) - Date.parse(b.answeredAt) || a.questionId.localeCompare(b.questionId)
}
