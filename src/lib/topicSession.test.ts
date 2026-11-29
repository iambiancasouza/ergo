import { describe, expect, it } from "vitest";

import { planTopicSession } from "./topicSession";

const today = "2026-11-29";
// q01 a q15, já na ordem do treino (mais fácil primeiro).
const questionIds = Array.from({ length: 15 }, (_, index) => `q${String(index + 1).padStart(2, "0")}`);
const answer = (questionId: string, answeredAt: string) => ({ questionId, answeredAt });

describe("planTopicSession", () => {
  it("sem histórico: as 10 primeiras inéditas, na ordem do treino", () => {
    expect(planTopicSession({ today, questionIds, attempts: [], reviews: [] })).toEqual(questionIds.slice(0, 10));
  });

  it("com menos de 10 questões no tema, usa todas", () => {
    const few = questionIds.slice(0, 4);
    expect(planTopicSession({ today, questionIds: few, attempts: [], reviews: [] })).toEqual(few);
  });

  it("revisões vencidas entram primeiro, e o treino continua na ordem de dificuldade", () => {
    // q01–q10 respondidas; q14 e q15 também, e estão em revisão vencida.
    const attempts = [...questionIds.slice(0, 10), "q14", "q15"].map((id) => answer(id, "2026-11-20T10:00:00Z"));
    const reviews = [
      { questionId: "q15", dueDate: "2026-11-28" },
      { questionId: "q14", dueDate: "2026-11-29" },
    ];

    const plan = planTopicSession({ today, questionIds, attempts, reviews });
    expect(plan).toHaveLength(10);
    expect(plan).toEqual(expect.arrayContaining(["q14", "q15", "q11", "q12", "q13"]));
    // Mesma ordem da lista recebida: revisão não vai para a frente.
    expect(plan.slice(-2)).toEqual(["q14", "q15"]);
  });

  it("revisões ainda não vencidas não têm prioridade", () => {
    const attempts = [answer("q15", "2026-11-20T10:00:00Z")];
    const reviews = [{ questionId: "q15", dueDate: "2026-11-30" }];

    expect(planTopicSession({ today, questionIds, attempts, reviews })).not.toContain("q15");
  });

  it("acabando as inéditas, completa com as respondidas há mais tempo", () => {
    // Todas respondidas em 25/11, menos q09 e q12, respondidas só no começo do mês.
    const attempts = questionIds
      .filter((id) => id !== "q09" && id !== "q12")
      .map((id) => answer(id, "2026-11-25T10:00:00Z"));
    attempts.push(answer("q09", "2026-11-02T10:00:00Z"), answer("q12", "2026-11-03T10:00:00Z"));
    // q05 foi respondida em 01/11 e de novo em 26/11: vale a mais recente, a última de todas.
    attempts.push(answer("q05", "2026-11-01T10:00:00Z"), answer("q05", "2026-11-26T10:00:00Z"));

    const plan = planTopicSession({ today, questionIds, attempts, reviews: [] });
    expect(plan).toHaveLength(10);
    // q12 entra por ser das mais antigas (pela ordem do id, ela ficaria de fora).
    expect(plan).toEqual(expect.arrayContaining(["q09", "q12"]));
    expect(plan).not.toContain("q05");
  });

  it("ignora revisões de questões que não estão na lista (inativas ou de outro tema)", () => {
    const reviews = [{ questionId: "outra-01", dueDate: "2026-11-01" }];
    expect(planTopicSession({ today, questionIds, attempts: [], reviews })).toEqual(questionIds.slice(0, 10));
  });

  it("nunca repete questão", () => {
    const attempts = [answer("q01", "2026-11-01T10:00:00Z")];
    const reviews = [{ questionId: "q01", dueDate: "2026-11-02" }];
    const plan = planTopicSession({ today, questionIds, attempts, reviews });
    expect(new Set(plan).size).toBe(plan.length);
  });
});
