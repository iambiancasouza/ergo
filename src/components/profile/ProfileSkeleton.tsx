export function ProfileSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-5">
      <div className="glass flex flex-col gap-4 rounded-3xl p-5">
        <div className="flex items-center gap-4">
          <span className="size-22 shrink-0 animate-pulse rounded-full bg-white/10" />
          <div className="flex flex-1 flex-col gap-2">
            <span className="h-5 w-32 animate-pulse rounded-full bg-white/10" />
            <span className="h-4 w-44 animate-pulse rounded-full bg-white/10" />
          </div>
        </div>
        <span className="h-4 w-52 animate-pulse rounded-full bg-white/10" />
      </div>
      <div className="glass flex flex-col gap-3.5 rounded-3xl p-5">
        <span className="h-5 w-36 animate-pulse rounded-full bg-white/10" />
        <div className="flex gap-2">
          {Array.from({ length: 5 }, (_, index) => (
            <span key={index} className="h-11 flex-1 animate-pulse rounded-full bg-white/10" />
          ))}
        </div>
        <span className="h-4 w-3/4 animate-pulse rounded-full bg-white/10" />
      </div>
      <div className="glass flex h-16 items-center gap-3 rounded-3xl pr-4 pl-3">
        <span className="size-9 shrink-0 animate-pulse rounded-full bg-white/10" />
        <span className="h-5 w-40 animate-pulse rounded-full bg-white/10" />
      </div>
    </div>
  )
}
