export function HomeSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-6">
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="h-4 w-40 animate-pulse rounded-full bg-white/10" />
          <span className="h-8 w-48 animate-pulse rounded-full bg-white/10" />
        </div>
        <span className="size-11 animate-pulse rounded-full bg-white/10" />
      </div>
      <div className="grid gap-5 md:grid-cols-2 md:gap-6">
        <div className="flex items-center gap-3.5">
          <span className="h-22.5 w-21 shrink-0 animate-pulse rounded-full bg-white/10" />
          <span className="h-16 flex-1 rounded-[20px] border border-white/10" />
        </div>
        <div className="glass flex flex-col gap-3.5 rounded-3xl p-4 md:self-center">
          <span className="h-5 w-28 animate-pulse rounded-full bg-white/10" />
          <div className="grid grid-cols-7 justify-items-center gap-1">
            {Array.from({ length: 7 }, (_, index) => (
              <span key={index} className="mt-5 size-9 animate-pulse rounded-full bg-white/10" />
            ))}
          </div>
        </div>
        <div className="glass flex flex-col gap-3 rounded-3xl p-5">
          <span className="h-6 w-40 animate-pulse rounded-full bg-white/10" />
          <span className="h-4 w-3/4 animate-pulse rounded-full bg-white/10" />
          <span className="mt-2 h-2 w-full animate-pulse rounded-full bg-white/10" />
          <span className="mt-2 h-14 rounded-full border border-white/10" />
        </div>
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-3 md:flex-1">
            {Array.from({ length: 3 }, (_, index) => (
              <span key={index} className="glass h-20 rounded-[20px] md:h-auto" />
            ))}
          </div>
          <span className="glass order-first mb-2 h-14 w-full rounded-full md:order-0 md:mb-0 md:h-16" />
        </div>
        <div className="glass flex flex-col gap-2.5 rounded-3xl p-4 md:col-span-2">
          <div className="flex items-center gap-3">
            <span className="size-9 shrink-0 animate-pulse rounded-full bg-white/10" />
            <span className="h-3 w-24 animate-pulse rounded-full bg-white/10" />
          </div>
          <span className="h-4 w-full animate-pulse rounded-full bg-white/10" />
          <span className="h-4 w-2/3 animate-pulse rounded-full bg-white/10" />
        </div>
      </div>
    </div>
  )
}
