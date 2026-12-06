import { z } from "zod"

import { compareAnswerOrder } from "@/lib/answerOrder"
import { dayKeyIn } from "@/lib/dayKey"
import { createClient } from "@/lib/supabase/server"
import { planTopicSession } from "@/lib/topicSession"
import type { TopicTraining, TrainingQuestion } from "@/types/training"

export const questionColumns = "id, statement, premises, prompt, options, correct_index, explanation, difficulty"

type QuestionRow = {
  id: string
  statement: string
  premises: string[] | null
  prompt: string
  options: string[]
  correct_index: number
  explanation: string
  difficulty: number
}

export function toTrainingQuestion(row: QuestionRow): TrainingQuestion {
  return {
    id: row.id,
    statement: row.statement,
    premises: row.premises,
    prompt: row.prompt,
    options: row.options,
    correctIndex: row.correct_index,
    explanation: row.explanation,
    difficulty: row.difficulty,
  }
}

/** Até 10 questões do tema (planTopicSession), na ordem do treino. */
export async function getTopicTraining(slug: string, timezone: string): Promise<TopicTraining | null> {
  const supabase = await createClient()

  const { data: topic, error: topicError } = await supabase
    .from("topics")
    .select("id, name")
    .eq("slug", slug)
    .maybeSingle()

  if (topicError) throw new Error(`Não foi possível carregar o tema: ${topicError.message}`)
  if (!topic) return null

  const { data: questions, error } = await supabase
    .from("questions")
    .select(questionColumns)
    .eq("topic_id", topic.id)
    .eq("active", true)
    .order("difficulty")
    .order("id")

  if (error) throw new Error(`Não foi possível carregar as questões: ${error.message}`)

  const questionIds = questions.map((question) => question.id)
  const today = dayKeyIn(new Date(), timezone)
  // O RLS só devolve as respostas e revisões da própria pessoa.
  const [attemptsResult, reviewsResult] = await Promise.all([
    supabase.from("attempts").select("question_id, answered_at").in("question_id", questionIds),
    supabase
      .from("review_schedule")
      .select("question_id, due_date")
      .in("question_id", questionIds)
      .lte("due_date", today),
  ])

  const historyError = attemptsResult.error ?? reviewsResult.error
  if (historyError) throw new Error(`Não foi possível carregar o histórico do tema: ${historyError.message}`)

  const chosen = new Set(
    planTopicSession({
      today,
      questionIds,
      attempts: (attemptsResult.data ?? []).map((row) => ({ questionId: row.question_id, answeredAt: row.answered_at })),
      reviews: (reviewsResult.data ?? []).map((row) => ({ questionId: row.question_id, dueDate: row.due_date })),
    }),
  )

  return { topic, questions: questions.filter((question) => chosen.has(question.id)).map(toTrainingQuestion) }
}

// As questões que a pessoa errou numa sessão (o RLS só devolve as respostas dela), na mesma ordem
// da tela de Resultado.
export async function getReviewTraining(sessionId: string): Promise<TrainingQuestion[]> {
  if (!z.uuid().safeParse(sessionId).success) return []

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("attempts")
    .select(`answered_at, questions(${questionColumns}, active)`)
    .eq("session_id", sessionId)
    .eq("is_correct", false)

  if (error) throw new Error(`Não foi possível carregar os erros: ${error.message}`)

  return data
    .flatMap(({ answered_at, questions: question }) =>
      question?.active ? [{ questionId: question.id, answeredAt: answered_at, question }] : [],
    )
    .sort(compareAnswerOrder)
    .map(({ question }) => toTrainingQuestion(question))
}
