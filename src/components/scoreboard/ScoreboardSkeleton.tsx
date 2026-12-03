export function ScoreboardSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-5 md:grid-cols-2 md:items-start md:gap-6">
      <div className="flex flex-col gap-5">
        <div className="glass flex flex-col items-center gap-4 rounded-[28px] px-5 pt-6 pb-5">
          <span className="size-42 animate-pulse rounded-full border-12 border-white/10" />
          <span className="h-4 w-36 animate-pulse rounded-full bg-white/10" />
          <span className="h-22 w-full animate-pulse rounded-2xl bg-white/5" />
        </div>
        <div className="flex items-center gap-3.5">
          <span className="h-22.5 w-21 shrink-0 animate-pulse rounded-full bg-white/10" />
          <span className="h-20 flex-1 rounded-[20px] border border-white/10" />
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <span className="mx-1 h-5 w-28 animate-pulse rounded-full bg-white/10" />
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 9 }, (_, index) => (
            <span key={index} className="flex flex-col items-center gap-2.5 py-3">
              <span className="size-16 animate-pulse rounded-full border-4 border-white/10" />
              <span className="h-3 w-16 animate-pulse rounded-full bg-white/10" />
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
