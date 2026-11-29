type SparklinePoint = { index: number; x: number; y: number };

type SparklineBox = {
  width: number;
  height: number;
  /** Folga nas bordas, para os pontos não ficarem cortados. */
  padding: number;
};

// Com valores muito próximos (ex.: 66% e 67%), a linha ainda mostra no mínimo 10 pontos de altura,
// para uma variação pequena não parecer um salto.
const minRange = 10;

/**
 * Posição de cada valor numa linha de `width` × `height`. Os valores ficam igualmente espaçados
 * na horizontal, inclusive os null (semanas sem respostas), que não viram ponto. Na vertical,
 * a escala vai do menor ao maior valor, e o maior fica em cima.
 */
export function sparklinePoints(values: readonly (number | null)[], box: SparklineBox): SparklinePoint[] {
  const known = values.filter((value): value is number => value !== null);
  if (known.length === 0) return [];

  const middle = (Math.min(...known) + Math.max(...known)) / 2;
  const range = Math.max(Math.max(...known) - Math.min(...known), minRange);
  const low = middle - range / 2;

  const innerWidth = box.width - 2 * box.padding;
  const innerHeight = box.height - 2 * box.padding;
  const step = values.length > 1 ? innerWidth / (values.length - 1) : 0;

  return values.flatMap((value, index) => {
    if (value === null) return [];
    const x = values.length > 1 ? box.padding + index * step : box.width / 2;
    const y = box.padding + (1 - (value - low) / range) * innerHeight;
    return [{ index, x: round(x), y: round(y) }];
  });
}

// Duas casas: o HTML do servidor e o do navegador precisam ser iguais.
function round(value: number): number {
  return Math.round(value * 100) / 100;
}
