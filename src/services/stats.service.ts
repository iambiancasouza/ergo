import { dayKeyIn } from "@/lib/dayKey"
import {
  accuracyChange,
  recentSummary,
  topicStats,
  weeklyAccuracy,
  type AccuracyChange,
  type AttemptStat,
  type RecentSummary,
  type TopicAttemptStat,
  type TopicStat,
  type WeekAccuracy,
} from "@/lib/stats"
import { createClient } from "@/lib/supabase/server"
import { rankTopicsByWeakness } from "@/lib/weakestTopic"

// O PostgREST devolve no máximo 1000 linhas por consulta. As mais recentes bastam para
// os 7 dias e para a sequência: são 1000 treinos concluídos, então ela só para de crescer
// depois de ~333 dias seguidos com 3 treinos por dia (~1000 dias com 1 por dia).
// No Placar, as 8 semanas só ficam incompletas com mais de ~18 questões por dia.
const rowsLimit = 1000

type HomeStats = RecentSummary & {
  /** Dias (yyyy-MM-dd) com pelo menos um treino concluído. */
  trainedDays: Set<string>
  /** Respondeu alguma questão hoje, mesmo sem concluir o treino. */
  answeredToday: boolean
  totalAnswered: number
}

export async function getHomeStats(timezone: string): Promise<HomeStats> {
  const supabase = await createClient()
  const today = dayKeyIn(new Date(), timezone)

  // O RLS só devolve as respostas e sessões da própria pessoa.
  const [attemptsResult, countResult, sessionsResult] = await Promise.all([
    supabase
      .from("attempts")
      .select("is_correct, time_ms, answered_at")
      .order("answered_at", { ascending: false })
      .limit(rowsLimit),
    // Só a contagem, sem linhas: o total passa do limite de 1000 com o tempo.
    supabase.from("attempts").select("id", { count: "exact", head: true }),
    supabase
      .from("sessions")
      .select("finished_at")
      .not("finished_at", "is", null)
      .order("finished_at", { ascending: false })
      .limit(rowsLimit),
  ])

  const error = attemptsResult.error ?? countResult.error ?? sessionsResult.error
  if (error) throw new Error(`Não foi possível carregar o desempenho: ${error.message}`)

  const attempts: AttemptStat[] = (attemptsResult.data ?? []).map((row) => ({
    dayKey: dayKeyIn(new Date(row.answered_at), timezone),
    isCorrect: row.is_correct,
    timeMs: row.time_ms,
  }))
  // Um treino largado no meio não conta: a sequência é feita de treinos concluídos.
  const trainedDays = new Set(
    (sessionsResult.data ?? []).flatMap((row) => (row.finished_at ? [dayKeyIn(new Date(row.finished_at), timezone)] : [])),
  )

  return {
    ...recentSummary(attempts, today),
    trainedDays,
    answeredToday: attempts.some((attempt) => attempt.dayKey === today),
    totalAnswered: countResult.count ?? 0,
  }
}

export type ScoreboardTopic = TopicStat & { slug: string; name: string }

type ScoreboardStats = {
  /** % de acerto nos últimos 7 dias (o mesmo número do Início); null sem respostas. */
  recentAccuracy: number | null
  weeks: WeekAccuracy[]
  change: AccuracyChange | null
  /** Do maior acerto para o menor. */
  topics: ScoreboardTopic[]
  /** O tema mais fraco, pela mesma regra do treino do dia; null sem temas. */
  weakest: ScoreboardTopic | null
}

export async function getScoreboardStats(timezone: string): Promise<ScoreboardStats> {
  const supabase = await createClient()
  const today = dayKeyIn(new Date(), timezone)

  // O RLS só devolve as respostas da própria pessoa.
  const [topicsResult, attemptsResult] = await Promise.all([
    supabase.from("topics").select("id, slug, name").order("sort_order"),
    supabase
      .from("attempts")
      .select("is_correct, time_ms, answered_at, questions(topic_id)")
      .order("answered_at", { ascending: false })
      .limit(rowsLimit),
  ])

  const error = topicsResult.error ?? attemptsResult.error
  if (error) throw new Error(`Não foi possível carregar o placar: ${error.message}`)

  const topicRows = topicsResult.data ?? []
  const rows = attemptsResult.data ?? []

  const attempts: AttemptStat[] = rows.map((row) => ({
    dayKey: dayKeyIn(new Date(row.answered_at), timezone),
    isCorrect: row.is_correct,
    timeMs: row.time_ms,
  }))
  const topicAttempts: TopicAttemptStat[] = rows.flatMap((row) =>
    row.questions
      ? [{ topicId: row.questions.topic_id, isCorrect: row.is_correct, timeMs: row.time_ms, answeredAt: row.answered_at }]
      : [],
  )

  const topicIds = topicRows.map((topic) => topic.id)
  const topicById = new Map(topicRows.map((topic) => [topic.id, topic]))
  const topics = topicStats(topicIds, topicAttempts).flatMap((stat) => {
    const topic = topicById.get(stat.topicId)
    return topic ? [{ ...stat, slug: topic.slug, name: topic.name }] : []
  })
  const [weakestId] = rankTopicsByWeakness(topicIds, topicAttempts)

  const weeks = weeklyAccuracy(attempts, today)
  return {
    recentAccuracy: recentSummary(attempts, today).accuracy,
    weeks,
    change: accuracyChange(weeks),
    topics,
    weakest: topics.find((topic) => topic.topicId === weakestId) ?? null,
  }
}
