import type { Metadata } from "next"
import { Suspense } from "react"

import { signOut } from "@/app/actions/auth"
import { secondaryButton } from "@/components/auth/authStyles"
import { LegalFooter } from "@/components/layout/LegalFooter"
import { PageHeader } from "@/components/layout/PageHeader"
import { DeleteAccountButton } from "@/components/profile/DeleteAccountButton"
import { ProfileCard } from "@/components/profile/ProfileCard"
import { ProfileSkeleton } from "@/components/profile/ProfileSkeleton"
import { SavedTipsDrawer } from "@/components/profile/SavedTipsDrawer"
import { TargetTimeCard } from "@/components/profile/TargetTimeCard"
import { formatDayKey } from "@/lib/dayKey"
import { getAccountEmail, getProfile } from "@/services/profile.service"
import { getSavedTips } from "@/services/savedTips.service"

export const metadata: Metadata = { title: "Perfil" }

export default function ProfilePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-5 pt-6 pb-8 md:px-8 xl:pt-8">
      <PageHeader title="Perfil" description="Sua conta, sua meta de tempo por questão e suas dicas salvas." />

      {/* Lê a sessão (cookies): com cacheComponents, precisa de Suspense. */}
      <div className="max-w-md">
        <Suspense fallback={<ProfileSkeleton />}>
          <ProfileContent />
        </Suspense>
      </div>

      <div className="flex max-w-sm flex-col items-center gap-5">
        <form action={signOut} className="w-full">
          <button type="submit" className={secondaryButton}>
            Sair da conta
          </button>
        </form>
        <DeleteAccountButton />
      </div>

      <LegalFooter />
    </main>
  )
}

async function ProfileContent() {
  const [profile, email, savedTips] = await Promise.all([getProfile(), getAccountEmail(), getSavedTips()])

  return (
    <div className="flex flex-col gap-5">
      <ProfileCard
        name={profile.displayName}
        email={email}
        joinedOn={profile.createdDay ? formatDayKey(profile.createdDay) : null}
        avatarUrl={profile.avatarUrl}
      />
      <TargetTimeCard targetSeconds={profile.targetSeconds} />
      <SavedTipsDrawer savedTips={savedTips} />
    </div>
  )
}
