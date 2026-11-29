import { describe, expect, it } from "vitest";

import {
  accuracyChange,
  recentSummary,
  streakDays,
  topicStats,
  weeklyAccuracy,
  weekStrip,
  type AttemptStat,
  type TopicAttemptStat,
  type WeekAccuracy,
} from "./stats";

// 2026-11-29 é um domingo.
const today = "2026-11-29";

describe("streakDays", () => {
  it("conta a partir de hoje quando hoje já teve treino", () => {
    expect(streakDays(new Set(["2026-11-27", "2026-11-28", "2026-11-29"]), today)).toBe(3);
  });

  it("conta a partir de ontem quando hoje ainda não teve treino", () => {
    expect(streakDays(new Set(["2026-11-27", "2026-11-28"]), today)).toBe(2);
  });

  it("zera quando nem hoje nem ontem tiveram treino", () => {
    expect(streakDays(new Set(["2026-11-26", "2026-11-27"]), today)).toBe(0);
  });

  it("para no primeiro dia sem treino", () => {
    expect(streakDays(new Set(["2026-11-25", "2026-11-27", "2026-11-28", "2026-11-29"]), today)).toBe(3);
  });

  it("atravessa a virada do mês", () => {
    expect(streakDays(new Set(["2026-11-30", "2026-12-01"]), "2026-12-01")).toBe(2);
  });

  it("sem nenhum treino", () => {
    expect(streakDays(new Set(), today)).toBe(0);
  });
});

describe("weekStrip", () => {
  it("os últimos 7 dias terminando hoje, com a letra de cada dia", () => {
    const week = weekStrip(new Set(["2026-11-23", "2026-11-28"]), today);
    expect(week.map((day) => day.dayKey)).toEqual([
      "2026-11-23",
      "2026-11-24",
      "2026-11-25",
      "2026-11-26",
      "2026-11-27",
      "2026-11-28",
      "2026-11-29",
    ]);
    expect(week.map((day) => day.letter).join("")).toBe("STQQSSD");
    expect(week.map((day) => day.trained)).toEqual([true, false, false, false, false, true, false]);
    expect(week.map((day) => day.isToday)).toEqual([false, false, false, false, false, false, true]);
  });
});

describe("recentSummary", () => {
  const attempt = (dayKey: string, isCorrect: boolean, timeMs: number): AttemptStat => ({ dayKey, isCorrect, timeMs });

  it("% de acerto e tempo médio dos últimos 7 dias, contando hoje", () => {
    const attempts = [
      attempt("2026-11-29", true, 60_000),
      attempt("2026-11-25", false, 90_000),
      attempt("2026-11-23", true, 120_000),
      attempt("2026-11-23", true, 30_000),
      // Fora da janela (8 dias atrás): não conta.
      attempt("2026-11-22", false, 600_000),
    ];
    expect(recentSummary(attempts, today)).toEqual({ accuracy: 75, averageMs: 75_000 });
  });

  it("arredonda a porcentagem", () => {
    const attempts = [attempt(today, true, 1000), attempt(today, false, 1000), attempt(today, false, 1000)];
    expect(recentSummary(attempts, today).accuracy).toBe(33);
  });

  it("sem respostas no período", () => {
    expect(recentSummary([attempt("2026-11-01", true, 1000)], today)).toEqual({ accuracy: null, averageMs: null });
  });
});

describe("weeklyAccuracy", () => {
  const answer = (dayKey: string, isCorrect: boolean): AttemptStat => ({ dayKey, isCorrect, timeMs: 60_000 });

  it("blocos de 7 dias, o último terminando hoje, até 8 semanas", () => {
    const weeks = weeklyAccuracy([answer("2026-10-05", true)], today);
    expect(weeks).toHaveLength(8);
    expect(weeks[0]).toMatchObject({ label: "S1", firstDay: "2026-10-05", lastDay: "2026-10-11", isCurrent: false });
    expect(weeks[6]).toMatchObject({ label: "S7", firstDay: "2026-11-16", lastDay: "2026-11-22", isCurrent: false });
    expect(weeks[7]).toMatchObject({ label: "S8", firstDay: "2026-11-23", lastDay: "2026-11-29", isCurrent: true });
  });

  it("começa na primeira semana com respostas, renumerando a partir de S1", () => {
    const weeks = weeklyAccuracy([answer("2026-11-16", true), answer("2026-11-29", false)], today);
    expect(weeks.map((week) => week.label)).toEqual(["S1", "S2"]);
    expect(weeks[0]).toMatchObject({ firstDay: "2026-11-16", accuracy: 100, answered: 1, isCurrent: false });
    expect(weeks[1]).toMatchObject({ firstDay: "2026-11-23", accuracy: 0, answered: 1, isCurrent: true });
  });

  it("mantém as semanas vazias depois da primeira com respostas, inclusive a atual", () => {
    const weeks = weeklyAccuracy([answer("2026-11-09", true)], today);
    expect(weeks.map((week) => week.accuracy)).toEqual([100, null, null]);
    expect(weeks[2]).toMatchObject({ isCurrent: true, answered: 0 });
  });

  it("só a semana atual quando todas as respostas são desta semana", () => {
    const weeks = weeklyAccuracy([answer("2026-11-29", true), answer("2026-11-23", false)], today);
    expect(weeks).toHaveLength(1);
    expect(weeks[0]).toMatchObject({ label: "S1", accuracy: 50, answered: 2, isCurrent: true });
  });

  it("a semana atual é a mesma janela do recentSummary", () => {
    const attempts = [answer("2026-11-23", true), answer("2026-11-22", false), answer("2026-11-29", false)];
    expect(weeklyAccuracy(attempts, today).at(-1)?.accuracy).toBe(recentSummary(attempts, today).accuracy);
  });

  it("lista vazia sem respostas nas 8 semanas", () => {
    expect(weeklyAccuracy([], today)).toEqual([]);
    expect(weeklyAccuracy([answer("2026-10-04", true)], today)).toEqual([]);
  });
});

describe("accuracyChange", () => {
  const weeks = (values: (number | null)[]): WeekAccuracy[] =>
    values.map((accuracy, index) => ({
      label: `S${index + 1}`,
      firstDay: "",
      lastDay: "",
      accuracy,
      answered: accuracy === null ? 0 : 10,
      isCurrent: index === values.length - 1,
    }));

  it("compara a primeira e a última semana com respostas", () => {
    expect(accuracyChange(weeks([null, 50, 60, null, 68, null, null, null]))).toEqual({ points: 18, weeks: 4 });
  });

  it("devolve a queda como número negativo", () => {
    expect(accuracyChange(weeks([80, null, null, null, null, null, null, 70]))).toEqual({ points: -10, weeks: 8 });
  });

  it("null com menos de duas semanas com respostas", () => {
    expect(accuracyChange(weeks([null, null, 70, null, null, null, null, null]))).toBeNull();
    expect(accuracyChange(weeks(Array.from({ length: 8 }, () => null)))).toBeNull();
  });
});

describe("topicStats", () => {
  // n respostas do tema, as `correct` primeiras certas, uma por minuto, cada uma com `timeMs`.
  function answers(topicId: number, total: number, correct: number, timeMs = 60_000): TopicAttemptStat[] {
    return Array.from({ length: total }, (_, index) => ({
      topicId,
      isCorrect: index < correct,
      timeMs,
      answeredAt: new Date(Date.parse("2026-11-01T10:00:00Z") + index * 60_000).toISOString(),
    }));
  }

  it("ordena do maior acerto para o menor, com % e tempo médio", () => {
    const stats = topicStats([1, 2], [...answers(1, 5, 2, 40_000), ...answers(2, 5, 4, 80_000)]);
    expect(stats).toEqual([
      { topicId: 2, accuracy: 80, averageMs: 80_000 },
      { topicId: 1, accuracy: 40, averageMs: 40_000 },
    ]);
  });

  it("com menos de 5 respostas, sem % nem tempo, e vai para o fim", () => {
    const stats = topicStats([1, 2, 3], [...answers(1, 4, 4), ...answers(2, 5, 0)]);
    expect(stats.map((stat) => stat.topicId)).toEqual([2, 1, 3]);
    expect(stats[1]).toEqual({ topicId: 1, accuracy: null, averageMs: null });
    expect(stats[2]).toEqual({ topicId: 3, accuracy: null, averageMs: null });
  });

  it("conta só as últimas 30 respostas do tema", () => {
    // 40 respostas: as 10 primeiras (mais antigas) certas, as 30 últimas erradas.
    const [stat] = topicStats([1], answers(1, 40, 10));
    expect(stat).toMatchObject({ accuracy: 0 });
  });

  it("empate mantém a ordem recebida", () => {
    const stats = topicStats([3, 1, 2], [...answers(1, 5, 3), ...answers(2, 5, 3), ...answers(3, 5, 3)]);
    expect(stats.map((stat) => stat.topicId)).toEqual([3, 1, 2]);
  });
});
