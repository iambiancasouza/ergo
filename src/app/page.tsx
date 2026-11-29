import { Suspense } from "react";

import { DailyCard } from "@/components/home/DailyCard";
import { HomeSkeleton } from "@/components/home/HomeSkeleton";
import { StatTiles } from "@/components/home/StatTiles";
import { WeekStrip } from "@/components/home/WeekStrip";
import { WheelSheet } from "@/components/home/WheelSheet";
import { describeDailyMix } from "@/lib/dailyDescription";
import { formatLongDate } from "@/lib/dayKey";
import { getDailyTraining } from "@/services/daily.service";
import { getProfile } from "@/services/profile.service";
import { getHomeStats } from "@/services/stats.service";
import { getTopics } from "@/services/topics.service";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 pt-6 pb-8 md:px-8 xl:pt-8">
      {/* Nome, data e treino do dia dependem da pessoa (sessão): com cacheComponents, precisa de Suspense. */}
      <Suspense fallback={<HomeSkeleton />}>
        <HomeContent />
      </Suspense>
    </main>
  );
}

async function HomeContent() {
  const profile = await getProfile();
  const [{ questions, plan, weakestTopicName }, topics, stats] = await Promise.all([
    getDailyTraining(profile.timezone),
    getTopics(),
    getHomeStats(profile.timezone),
  ]);
  const firstName = profile.displayName?.split(" ")[0];

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="text-fg-muted">{formatLongDate(new Date(), profile.timezone)}</p>
        <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em]">{firstName ? `Olá, ${firstName}` : "Olá!"}</h1>
      </header>

      {/* Celular: uma coluna (semana, treino do dia, "Sortear um tema", números; a ordem do botão vem
          do WheelSheet). Tablet e notebook: a semana em cima (na largura de uma coluna, junto da
          saudação) e, embaixo, o treino do dia e o bloco números + roleta lado a lado, com a mesma altura. */}
      <div className="grid gap-5 md:grid-cols-2 md:gap-6">
        <div className="md:col-span-2 md:max-w-[calc(50%-0.75rem)]">
          <WeekStrip week={stats.week} streak={stats.streak} trainedToday={stats.trainedToday} />
        </div>

        {questions.length > 0 ? (
          <DailyCard
            questionCount={questions.length}
            mix={describeDailyMix({ ...plan, weakestTopicName })}
            minutes={Math.max(1, Math.round((questions.length * profile.targetSeconds) / 60))}
          />
        ) : null}

        <div className="flex flex-col gap-3">
          <StatTiles accuracy={stats.accuracy} averageMs={stats.averageMs} totalAnswered={stats.totalAnswered} />
          {topics.length > 0 ? <WheelSheet topics={topics} /> : null}
        </div>
      </div>
    </div>
  );
}
