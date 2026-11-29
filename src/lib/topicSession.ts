const sessionSize = 10;

type TopicSessionInput = {
  today: string;
  /** Questões ativas do tema, na ordem do treino (mais fácil primeiro). */
  questionIds: string[];
  /** Respostas da pessoa a questões do tema. */
  attempts: { questionId: string; answeredAt: string }[];
  /** Revisões da pessoa em questões do tema. */
  reviews: { questionId: string; dueDate: string }[];
};

/**
 * Treino por tema, sem acessar o banco: até 10 questões do tema, nesta prioridade:
 * 1. revisões vencidas (`dueDate <= hoje`), as mais atrasadas primeiro;
 * 2. inéditas, da mais fácil para a mais difícil;
 * 3. as respondidas há mais tempo.
 * Nunca repete questão. Devolve as escolhidas na ordem do treino (mais fácil primeiro).
 */
export function planTopicSession({ today, questionIds, attempts, reviews }: TopicSessionInput): string[] {
  const active = new Set(questionIds);
  const chosen = new Set<string>();
  const add = (id: string) => {
    if (chosen.size < sessionSize && active.has(id)) chosen.add(id);
  };

  // 1. Revisões vencidas ("yyyy-MM-dd" compara certo como texto).
  reviews
    .filter((review) => review.dueDate <= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.questionId.localeCompare(b.questionId))
    .forEach((review) => add(review.questionId));

  // 2. Inéditas, na ordem do treino.
  const lastAnswered = new Map<string, number>();
  for (const attempt of attempts) {
    const time = Date.parse(attempt.answeredAt);
    lastAnswered.set(attempt.questionId, Math.max(time, lastAnswered.get(attempt.questionId) ?? 0));
  }
  questionIds.filter((id) => !lastAnswered.has(id)).forEach(add);

  // 3. As respondidas há mais tempo.
  [...lastAnswered.entries()]
    .sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]))
    .forEach(([id]) => add(id));

  // Ordem do treino: a mesma da lista recebida, para não começar por uma difícil só porque era revisão.
  return questionIds.filter((id) => chosen.has(id));
}
