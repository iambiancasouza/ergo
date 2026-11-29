import { describe, expect, it } from "vitest";

import { mosaicSpans } from "./topicMosaic";

// Soma das colunas ocupadas: precisa ser múltiplo de 3 para as linhas fecharem.
const cells = (spans: number[]) => spans.reduce((sum, span) => sum + span, 0);

describe("mosaicSpans", () => {
  it("10 temas: os 2 primeiros ficam largos (12 células, 4 linhas)", () => {
    const spans = mosaicSpans(10);
    expect(spans.slice(0, 3)).toEqual([2, 2, 1]);
    expect(cells(spans)).toBe(12);
  });

  it("11 temas: só o primeiro fica largo", () => {
    expect(mosaicSpans(11).filter((span) => span === 2)).toHaveLength(1);
    expect(cells(mosaicSpans(11))).toBe(12);
  });

  it("múltiplo de 3: nenhum bloco largo", () => {
    expect(mosaicSpans(9).every((span) => span === 1)).toBe(true);
  });

  it("poucos temas", () => {
    expect(mosaicSpans(1)).toEqual([2]);
    expect(mosaicSpans(2)).toEqual([2, 1]);
    expect(mosaicSpans(0)).toEqual([]);
  });
});
