import { describe, expect, it } from "vitest";

import { describeDailyMix } from "./dailyDescription";

const base = { reviewCount: 0, newCount: 0, repeatCount: 0, weakestTopicName: "Associação lógica", weakestHasData: true };

describe("describeDailyMix", () => {
  it("revisões e novas com o tema mais fraco, como no esboço", () => {
    expect(describeDailyMix({ ...base, reviewCount: 6, newCount: 4 })).toEqual({
      parts: [
        { kind: "review", count: 6, label: "revisões" },
        { kind: "new", count: 4, label: "novas" },
      ],
      focusTopicName: "Associação lógica",
    });
  });

  it("sem dados suficientes não mostra tema de foco", () => {
    expect(describeDailyMix({ ...base, newCount: 10, weakestHasData: false }).focusTopicName).toBeNull();
  });

  it("sem novas não mostra tema de foco", () => {
    expect(describeDailyMix({ ...base, reviewCount: 3, repeatCount: 7 })).toEqual({
      parts: [
        { kind: "review", count: 3, label: "revisões" },
        { kind: "repeat", count: 7, label: "para repetir" },
      ],
      focusTopicName: null,
    });
  });

  it("singular", () => {
    expect(describeDailyMix({ ...base, reviewCount: 1, newCount: 1 }).parts.map((part) => part.label)).toEqual([
      "revisão",
      "nova",
    ]);
  });
});
