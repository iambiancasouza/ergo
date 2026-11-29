export function HomeSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="h-4 w-40 animate-pulse rounded-full bg-white/10" />
        <span className="h-8 w-48 animate-pulse rounded-full bg-white/10" />
      </div>
      <div className="grid gap-5 md:grid-cols-2 md:gap-6">
        <div className="flex flex-col gap-3 md:col-span-2 md:max-w-[calc(50%-0.75rem)]">
          <span className="h-4 w-44 animate-pulse rounded-full bg-white/10" />
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: 7 }, (_, index) => (
              <span key={index} className="mx-auto mt-5 size-9.5 rounded-full border border-white/10" />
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
          <span className="glass order-first mb-2 h-14 w-56 self-center rounded-full md:order-0 md:mb-0 md:h-16 md:w-full md:self-auto" />
        </div>
      </div>
    </div>
  );
}
