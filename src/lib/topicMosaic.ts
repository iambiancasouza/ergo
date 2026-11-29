/**
 * Quantas colunas cada bloco do mosaico ocupa (1 ou 2), para as linhas fecharem sem buraco.
 * Os blocos que sobrariam na última linha viram blocos largos, começando pelos primeiros
 * da lista (os temas de maior acerto). A grade usa `grid-auto-flow: dense` para encaixá-los.
 */
export function mosaicSpans(count: number, columns = 3): number[] {
  const missing = (columns - (count % columns)) % columns;
  return Array.from({ length: count }, (_, index) => (index < missing ? 2 : 1));
}
