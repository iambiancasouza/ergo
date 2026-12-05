import { SaveTipButton } from "@/components/home/SaveTipButton"
import { Bulb } from "@/components/ui/Bulb"
import type { Tip } from "@/lib/tipSchema"

export function DailyTipCard({ tip, saved }: { tip: Tip; saved: boolean }) {
  return (
    <section aria-labelledby="dailyTipTitle" className="glass flex flex-col gap-2.5 rounded-3xl p-4 md:col-span-2">
      <header className="flex items-center gap-3">
        <Bulb size={36} animated />
        <h2 id="dailyTipTitle" className="text-xs font-bold tracking-[0.08em] text-accent uppercase">
          Dica do dia
        </h2>
        <SaveTipButton tipId={tip.id} saved={saved} />
      </header>
      <p className="text-[15px] leading-normal">{tip.dica}</p>
    </section>
  )
}
