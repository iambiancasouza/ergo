import { describe, expect, it } from "vitest";

import { sparklinePoints } from "./sparkline";

const box = { width: 300, height: 100, padding: 10 };

describe("sparklinePoints", () => {
  it("espaça os valores igualmente, o maior em cima e o menor embaixo", () => {
    expect(sparklinePoints([50, 60, 70], box)).toEqual([
      { index: 0, x: 10, y: 90 },
      { index: 1, x: 150, y: 50 },
      { index: 2, x: 290, y: 10 },
    ]);
  });

  it("semana sem respostas guarda o lugar, mas não vira ponto", () => {
    const points = sparklinePoints([50, null, 70], box);
    expect(points.map((point) => point.index)).toEqual([0, 2]);
    expect(points[1].x).toBe(290);
  });

  it("valores próximos usam no mínimo 10 pontos de altura", () => {
    // 66 e 68: o meio (67) fica no centro e a escala vai de 62 a 72.
    expect(sparklinePoints([66, 68], box)).toEqual([
      { index: 0, x: 10, y: 58 },
      { index: 1, x: 290, y: 42 },
    ]);
  });

  it("um valor só fica no centro", () => {
    expect(sparklinePoints([70], box)).toEqual([{ index: 0, x: 150, y: 50 }]);
  });

  it("sem valores, sem pontos", () => {
    expect(sparklinePoints([], box)).toEqual([]);
    expect(sparklinePoints([null, null], box)).toEqual([]);
  });
});
