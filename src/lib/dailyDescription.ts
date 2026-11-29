type DailySummary = {
  reviewCount: number;
  newCount: number;
  repeatCount: number;
  weakestTopicName: string | null;
  weakestHasData: boolean;
};

export type DailyMixKind = "review" | "new" | "repeat";

type DailyMixPart = {
  kind: DailyMixKind;
  count: number;
  label: string;
};

export type DailyMix = {
  parts: DailyMixPart[];
  /** Tema das novas, só quando ele é de fato o mais fraco (5+ tentativas). */
  focusTopicName: string | null;
};

// Ex.: 6 revisões + 4 novas de associação lógica → a barra e a legenda "6 revisões · 4 novas · Associação lógica".
export function describeDailyMix({ reviewCount, newCount, repeatCount, weakestTopicName, weakestHasData }: DailySummary): DailyMix {
  const parts: DailyMixPart[] = [];
  if (reviewCount > 0) parts.push({ kind: "review", count: reviewCount, label: reviewCount === 1 ? "revisão" : "revisões" });
  if (newCount > 0) parts.push({ kind: "new", count: newCount, label: newCount === 1 ? "nova" : "novas" });
  if (repeatCount > 0) parts.push({ kind: "repeat", count: repeatCount, label: "para repetir" });

  // Sem dados suficientes, a escolha do tema é só a ordem dos temas: não vale chamá-lo de foco.
  const focusTopicName = newCount > 0 && weakestHasData ? weakestTopicName : null;
  return { parts, focusTopicName };
}
