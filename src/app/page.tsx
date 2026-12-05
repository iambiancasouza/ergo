import { Suspense } from "react"

import { DailyCard } from "@/components/home/DailyCard"
import { DailyTipCard } from "@/components/home/DailyTipCard"
import { ErgoGreeting } from "@/components/home/ErgoGreeting"
import { HomeSkeleton } from "@/components/home/HomeSkeleton"
import { StatTiles } from "@/components/home/StatTiles"
import { StreakFlame } from "@/components/home/StreakFlame"
import { WeekStrip } from "@/components/home/WeekStrip"
import { WheelSheet } from "@/components/home/WheelSheet"
import { describeDailyMix } from "@/lib/dailyDescription"
import { pickDailyTip } from "@/lib/dailyTip"
import { dayKeyIn, formatLongDate } from "@/lib/dayKey"
import { pickErgoTip } from "@/lib/ergoTip"
import { streakDays } from "@/lib/stats"
import { estimatedMinutes } from "@/lib/targetTime"
import { dailyTips } from "@/lib/tipsContent"
import { weekStrip } from "@/lib/weekStrip"
import { getDailyTraining } from "@/services/daily.service"
import { getProfile } from "@/services/profile.service"
import { isTipSaved } from "@/services/savedTips.service"
import { getHomeStats } from "@/services/stats.service"
import { getTopics } from "@/services/topics.service"

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 pt-6 pb-8 md:px-8 xl:pt-8">
      {/* Nome, data e treino do dia dependem da pessoa (sessão): com cacheComponents, precisa de Suspense. */}
      <Suspense fallback={<HomeSkeleton />}>
        <HomeContent />
      </Suspense>
    </main>
  )
}

async function HomeContent() {
  const profile = await getProfile()
  const today = dayKeyIn(new Date(), profile.timezone)
  const dailyTip = pickDailyTip(dailyTips, today)
  const [{ questions, plan, weakestTopicName, progress }, topics, stats, dailyTipSaved] = await Promise.all([
    getDailyTraining(profile.timezone),
    getTopics(),
    getHomeStats(profile.timezone),
    isTipSaved(dailyTip.id),
  ])
  const firstName = profile.displayName?.split(" ")[0]
  const mix = describeDailyMix({ ...plan, weakestTopicName })
  // Um treino do dia completo pode não ter o fim gravado (ver getDailyTraining): ele também conta.
  const trainedDays = progress.status === "done" ? new Set([...stats.trainedDays, today]) : stats.trainedDays
  const trainedToday = trainedDays.has(today)
  const streak = streakDays(trainedDays, today)
  const showDailyCard = progress.status === "done" || questions.length > 0
  const tip = pickErgoTip({
    totalAnswered: stats.totalAnswered,
    trainedToday,
    answeredToday: stats.answeredToday,
    dailyInProgress: progress.status === "inProgress",
    dailyDone: progress.status === "done",
    dailyAvailable: showDailyCard,
    streak,
    reviewCount: plan.reviewCount,
    focusTopicName: mix.focusTopicName,
  })

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-fg-muted">{formatLongDate(new Date(), profile.timezone)}</p>
          <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em]">{firstName ? `Olá, ${firstName}` : "Olá!"}</h1>
        </div>
        <StreakFlame streak={streak} trainedToday={trainedToday} today={today} />
      </header>

      <div className="grid gap-5 md:grid-cols-2 md:gap-6">
        <ErgoGreeting tip={tip} />
        <WeekStrip {...weekStrip(today, trainedDays, profile.createdDay)} />

        {showDailyCard ? (
          <DailyCard
            progress={progress}
            questionCount={questions.length}
            mix={mix}
            minutes={estimatedMinutes(questions.length, profile.targetSeconds)}
          />
        ) : null}

        <div className="flex flex-col gap-3">
          <StatTiles accuracy={stats.accuracy} averageMs={stats.averageMs} totalAnswered={stats.totalAnswered} />
          {topics.length > 0 ? <WheelSheet topics={topics} /> : null}
        </div>

        <DailyTipCard tip={dailyTip} saved={dailyTipSaved} />
      </div>
    </div>
  )
}
