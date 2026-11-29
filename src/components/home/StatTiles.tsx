import { formatDuration } from "@/lib/formatDuration";

type StatTilesProps = {
  accuracy: number | null;
  averageMs: number | null;
  totalAnswered: number;
};

export function StatTiles({ accuracy, averageMs, totalAnswered }: StatTilesProps) {
  const tiles = [
    { value: accuracy === null ? "—" : `${accuracy}%`, label: "acertos · 7 dias" },
    { value: averageMs === null ? "—" : formatDuration(averageMs), label: "por questão · 7 dias" },
    { value: String(totalAnswered), label: "resolvidas" },
  ];

  return (
    // Do tablet em diante, os números crescem até a altura do cartão ao lado: rótulo em cima, número grande embaixo.
    <ul className="grid grid-cols-3 gap-3 md:flex-1">
      {tiles.map((tile) => (
        <li
          key={tile.label}
          className="glass flex flex-col gap-1 rounded-[20px] px-3.5 py-4 md:flex-col-reverse md:justify-between md:p-4 xl:p-5"
        >
          <span className="text-xl leading-tight font-medium tabular-nums md:text-[28px] md:tracking-[-0.02em] xl:text-[32px]">
            {tile.value}
          </span>
          <span className="text-xs leading-snug text-fg-subtle">{tile.label}</span>
        </li>
      ))}
    </ul>
  );
}
