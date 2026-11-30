/** Colunas (1 ou 2) de cada bloco, para as linhas fecharem sem buraco: os primeiros da lista viram
 *  largos, e a grade os encaixa com `grid-auto-flow: dense`. */
export function mosaicSpans(count: number, columns = 3): number[] {
  const missing = (columns - (count % columns)) % columns
  return Array.from({ length: count }, (_, index) => (index < missing ? 2 : 1))
}
