import type { Metadata } from "next"

import { signOut } from "@/app/actions/auth"
import { secondaryButton } from "@/components/auth/authStyles"
import { PageHeader } from "@/components/layout/PageHeader"
import { ErgoTipBubble } from "@/components/ui/ErgoTipBubble"
import { profileInProgressTip } from "@/lib/ergoMoments"

export const metadata: Metadata = { title: "Perfil" }

export default function ProfilePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-5 pt-6 pb-8 md:px-8 xl:pt-8">
      <PageHeader title="Perfil" description="Sua meta de tempo por questão e sua conta." />

      <div className="max-w-md">
        <ErgoTipBubble tip={profileInProgressTip} />
      </div>

      <form action={signOut} className="max-w-sm">
        <button type="submit" className={secondaryButton}>
          Sair da conta
        </button>
      </form>
    </main>
  )
}
