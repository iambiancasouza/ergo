import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { AccuracyCard } from "@/components/scoreboard/AccuracyCard";
import { FocusCard } from "@/components/scoreboard/FocusCard";
import { ScoreboardSkeleton } from "@/components/scoreboard/ScoreboardSkeleton";
import { TopicMosaic } from "@/components/scoreboard/TopicMosaic";
import { getProfile } from "@/services/profile.service";
import { getScoreboardStats } from "@/services/stats.service";

export const metadata: Metadata = { title: "Placar" };

export default function ScoreboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 pt-6 pb-8 md:px-8 xl:pt-8">
      <PageHeader title="Placar" description="Seus acertos por semana e por tema." />
      {/* Lê a sessão (cookies): com cacheComponents, precisa de Suspense. */}
      <Suspense fallback={<ScoreboardSkeleton />}>
        <ScoreboardContent />
      </Suspense>
    </main>
  );
}

async function ScoreboardContent() {
  const profile = await getProfile();
  const stats = await getScoreboardStats(profile.timezone);
  // O tema do "Onde focar" não se repete no mosaico.
  const otherTopics = stats.topics.filter((topic) => topic.topicId !== stats.weakest?.topicId);

  // Celular: uma coluna (acertos, onde focar, temas). Tablet e notebook: acertos e
  // "Onde focar" à esquerda, temas à direita.
  return (
    <div className="grid gap-5 md:grid-cols-2 md:items-start md:gap-6">
      <div className="flex flex-col gap-5">
        <AccuracyCard accuracy={stats.recentAccuracy} weeks={stats.weeks} change={stats.change} />
        {stats.weakest ? <FocusCard topic={stats.weakest} targetSeconds={profile.targetSeconds} /> : null}
      </div>
      {otherTopics.length > 0 ? <TopicMosaic topics={otherTopics} targetSeconds={profile.targetSeconds} /> : null}
    </div>
  );
}
