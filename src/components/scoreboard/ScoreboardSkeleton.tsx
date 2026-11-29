// Mesma grade da página: no tablet em diante, anel e "Onde focar" à esquerda, temas à direita.
export function ScoreboardSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-5 md:grid-cols-2 md:items-start md:gap-6">
      <div className="flex flex-col gap-5">
        <div className="glass flex flex-col items-center gap-4 rounded-[28px] px-5 pt-6 pb-5">
          <span className="size-42 animate-pulse rounded-full border-12 border-white/10" />
          <span className="h-4 w-36 animate-pulse rounded-full bg-white/10" />
          <span className="h-22 w-full animate-pulse rounded-2xl bg-white/5" />
        </div>
        <div className="glass flex items-center gap-3.5 rounded-3xl p-4.5">
          <span className="size-14 animate-pulse rounded-full border-6 border-white/10" />
          <span className="flex flex-1 flex-col gap-2">
            <span className="h-3 w-24 animate-pulse rounded-full bg-white/10" />
            <span className="h-5 w-40 animate-pulse rounded-full bg-white/10" />
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <span className="mx-1 h-5 w-28 animate-pulse rounded-full bg-white/10" />
        <div className="grid auto-rows-28 grid-cols-3 gap-2">
          {Array.from({ length: 10 }, (_, index) => (
            <span key={index} className={`glass rounded-[18px] ${index < 2 ? "col-span-2" : ""}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
