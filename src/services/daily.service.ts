import { completedDaily, dailyProgress, type DailyProgress, type DailySessionRow } from "@/lib/dailyProgress"
import { planDailySession, type DailyPlan } from "@/lib/dailySession"
import { dayKeyIn } from "@/lib/dayKey"
import { createClient } from "@/lib/supabase/server"
import { questionColumns, toTrainingQuestion } from "@/services/questions.service"
import type { TrainingQuestion } from "@/types/training"

// O PostgREST devolve no máximo 1000 linhas por consulta: as mais recentes bastam para as últimas
// 30 de cada tema. Se a pessoa passar de 1000 respostas, uma questão respondida só antes disso volta
// a contar como inédita.
const attemptsLimit = 1000

type DailyTraining = {
  /** Em andamento: só as que faltam. */
  questions: TrainingQuestion[]
  plan: DailyPlan
  weakestTopicName: string | null
  progress: DailyProgress
}

export async function getDailyTraining(timezone: string): Promise<DailyTraining> {
  const supabase = await createClient()
  const today = dayKeyIn(new Date(), timezone)

  // O RLS só devolve as respostas e revisões da própria pessoa.
  const [topicsResult, questionsResult, attemptsResult, reviewsResult, sessionResult] = await Promise.all([
    supabase.from("topics").select("id, name").order("sort_order"),
    supabase.from("questions").select(`${questionColumns}, topic_id`).eq("active", true).order("difficulty").order("id"),
    supabase
      .from("attempts")
      .select("question_id, is_correct, answered_at, questions(topic_id)")
      .order("answered_at", { ascending: false })
      .limit(attemptsLimit),
    supabase.from("review_schedule").select("question_id, due_date").lte("due_date", today),
    supabase
      .from("sessions")
      .select("id, started_at, finished_at, attempts(question_id, is_correct, time_ms, answered_at, questions(difficulty))")
      .eq("kind", "daily")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])

  const error =
    topicsResult.error ?? questionsResult.error ?? attemptsResult.error ?? reviewsResult.error ?? sessionResult.error
  if (error) throw new Error(`Não foi possível montar o treino do dia: ${error.message}`)

  const topics = topicsResult.data ?? []
  const rows = questionsResult.data ?? []
  const attempts = attemptsResult.data ?? []
  const reviews = reviewsResult.data ?? []
  const topicName = new Map(topics.map((topic) => [topic.id, topic.name]))
  const session = toDailySession(sessionResult.data, timezone)
  let progress = dailyProgress(session, today)

  const plan = planDailySession({
    today,
    topicIds: topics.map((topic) => topic.id),
    questions: rows.map((row) => ({ id: row.id, topicId: row.topic_id })),
    attempts: attempts.flatMap((attempt) =>
      attempt.questions
        ? [
            {
              questionId: attempt.question_id,
              topicId: attempt.questions.topic_id,
              isCorrect: attempt.is_correct,
              answeredAt: attempt.answered_at,
            },
          ]
        : [],
    ),
    reviews: reviews.map((review) => ({ questionId: review.question_id, dueDate: review.due_date })),
    answeredInSession: progress.status === "inProgress" ? progress.answered.map((attempt) => attempt.questionId) : [],
  })
  // Começado, mas sem nada para responder (ex.: o fim não foi gravado): conta como feito.
  if (session && progress.status === "inProgress" && plan.questionIds.length === 0) progress = completedDaily(session)

  const rowById = new Map(rows.map((row) => [row.id, row]))
  const questions = plan.questionIds.flatMap((id) => {
    const row = rowById.get(id)
    return row ? [{ ...toTrainingQuestion(row), topicName: topicName.get(row.topic_id) }] : []
  })

  return {
    questions,
    plan,
    weakestTopicName: plan.weakestTopicId === null ? null : (topicName.get(plan.weakestTopicId) ?? null),
    progress,
  }
}

type SessionWithAttempts = {
  id: string
  started_at: string
  finished_at: string | null
  attempts: {
    question_id: string
    is_correct: boolean
    time_ms: number
    answered_at: string
    questions: { difficulty: number } | null
  }[]
}

function toDailySession(row: SessionWithAttempts | null, timezone: string): DailySessionRow | null {
  if (!row) return null
  return {
    id: row.id,
    startedDay: dayKeyIn(new Date(row.started_at), timezone),
    finished: row.finished_at !== null,
    attempts: row.attempts.map((attempt) => ({
      questionId: attempt.question_id,
      isCorrect: attempt.is_correct,
      timeMs: attempt.time_ms,
      answeredAt: attempt.answered_at,
      difficulty: attempt.questions?.difficulty ?? 1,
    })),
  }
}
