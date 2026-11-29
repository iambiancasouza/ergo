import { addDays } from "@/lib/dayKey";
import { recentTopicAttempts, topicAccuracy, type TopicAttempt } from "@/lib/weakestTopic";

// Dias são chaves "yyyy-MM-dd" já no fuso da pessoa: quem chama converte com dayKeyIn.

export type AttemptStat = {
  dayKey: string;
  isCorrect: boolean;
  timeMs: number;
};

export type WeekDay = {
  dayKey: string;
  letter: string;
  trained: boolean;
  isToday: boolean;
};

export type RecentSummary = {
  /** % de acerto (0–100, arredondado); null sem respostas no período. */
  accuracy: number | null;
  /** Tempo médio por questão; null sem respostas no período. */
  averageMs: number | null;
};

// Domingo primeiro, como getUTCDay devolve.
const weekdayLetters = ["D", "S", "T", "Q", "Q", "S", "S"];

function weekdayOf(dayKey: string): number {
  const [year, month, day] = dayKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** Dias seguidos com treino. Conta a partir de hoje ou, se hoje ainda não teve treino, de ontem (regra do WMS). */
export function streakDays(trainedDays: ReadonlySet<string>, today: string): number {
  let day = trainedDays.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (trainedDays.has(day)) {
    count += 1;
    day = addDays(day, -1);
  }
  return count;
}

/** Os últimos 7 dias, terminando hoje (hoje é sempre a última bolinha). */
export function weekStrip(trainedDays: ReadonlySet<string>, today: string): WeekDay[] {
  return [6, 5, 4, 3, 2, 1, 0].map((daysAgo) => {
    const dayKey = addDays(today, -daysAgo);
    return {
      dayKey,
      letter: weekdayLetters[weekdayOf(dayKey)],
      trained: trainedDays.has(dayKey),
      isToday: daysAgo === 0,
    };
  });
}

type Answer = { isCorrect: boolean; timeMs: number };

/** % de acerto (0–100, arredondado) e tempo médio; os dois null sem respostas. */
function summarize(answers: readonly Answer[]): RecentSummary {
  if (answers.length === 0) return { accuracy: null, averageMs: null };
  const correct = answers.filter((answer) => answer.isCorrect).length;
  const totalMs = answers.reduce((sum, answer) => sum + answer.timeMs, 0);
  return {
    accuracy: Math.round((correct / answers.length) * 100),
    averageMs: Math.round(totalMs / answers.length),
  };
}

// Chaves "yyyy-MM-dd" se comparam como texto na mesma ordem das datas.
function between(attempts: readonly AttemptStat[], firstDay: string, lastDay: string): AttemptStat[] {
  return attempts.filter((attempt) => attempt.dayKey >= firstDay && attempt.dayKey <= lastDay);
}

/** % de acerto e tempo médio nos últimos `days` dias, contando hoje. */
export function recentSummary(attempts: AttemptStat[], today: string, days = 7): RecentSummary {
  return summarize(between(attempts, addDays(today, -(days - 1)), today));
}

export type WeekAccuracy = {
  /** "S1" (a mais antiga) até "S8" (a atual). */
  label: string;
  firstDay: string;
  lastDay: string;
  /** null sem respostas na semana. */
  accuracy: number | null;
  answered: number;
  isCurrent: boolean;
};

/**
 * % de acerto em blocos de 7 dias, o último terminando hoje (a mesma janela do "acertos · 7 dias"
 * do Início), da semana mais antiga para a atual. Começa na primeira semana com respostas (no máximo
 * `maxWeeks` atrás), para o gráfico crescer com o uso em vez de abrir cheio de semanas vazias.
 * A semana atual sempre entra; sem nenhuma resposta no período, devolve [].
 */
export function weeklyAccuracy(attempts: AttemptStat[], today: string, maxWeeks = 8): WeekAccuracy[] {
  const all = Array.from({ length: maxWeeks }, (_, index) => {
    const lastDay = addDays(today, -7 * (maxWeeks - 1 - index));
    const firstDay = addDays(lastDay, -6);
    return { firstDay, lastDay, answers: between(attempts, firstDay, lastDay) };
  });

  const firstWithData = all.findIndex((week) => week.answers.length > 0);
  if (firstWithData === -1) return [];

  return all.slice(firstWithData).map((week, index, shown) => ({
    label: `S${index + 1}`,
    firstDay: week.firstDay,
    lastDay: week.lastDay,
    accuracy: summarize(week.answers).accuracy,
    answered: week.answers.length,
    isCurrent: index === shown.length - 1,
  }));
}

export type AccuracyChange = {
  /** Pontos percentuais entre a primeira e a última semana com respostas (negativo = caiu). */
  points: number;
  /** Quantas semanas vão da primeira à última com respostas, contando as duas. */
  weeks: number;
};

/** Variação da % de acerto no gráfico; null com menos de duas semanas com respostas. */
export function accuracyChange(weeks: readonly WeekAccuracy[]): AccuracyChange | null {
  const withData = weeks.flatMap((week, index) => (week.accuracy === null ? [] : [{ accuracy: week.accuracy, index }]));
  if (withData.length < 2) return null;
  const first = withData[0];
  const last = withData[withData.length - 1];
  return { points: last.accuracy - first.accuracy, weeks: last.index - first.index + 1 };
}

export type TopicAttemptStat = TopicAttempt & { timeMs: number };

export type TopicStat = {
  topicId: number;
  /** Nas últimas 30 respostas do tema (a mesma regra do tema mais fraco); null com menos de 5. */
  accuracy: number | null;
  /** Tempo médio nas mesmas respostas; null quando a % também é null. */
  averageMs: number | null;
};

/**
 * % de acerto e tempo médio por tema, do maior acerto para o menor. Temas sem respostas
 * suficientes vão para o fim; empates ficam na ordem recebida (sort_order dos temas).
 */
export function topicStats(topicIds: readonly number[], attempts: readonly TopicAttemptStat[]): TopicStat[] {
  const stats = topicIds.map((topicId) => {
    const recent = recentTopicAttempts(attempts, topicId);
    // A % vem da mesma função do tema mais fraco, para o Placar e o treino do dia nunca discordarem.
    const accuracy = topicAccuracy(recent, topicId);
    const averageMs = accuracy === null ? null : summarize(recent).averageMs;
    return { topicId, accuracy, averageMs };
  });
  const rank = (stat: TopicStat) => stat.accuracy ?? -1;
  // sort é estável: empates mantêm a ordem dos temas.
  return stats.sort((a, b) => rank(b) - rank(a));
}

