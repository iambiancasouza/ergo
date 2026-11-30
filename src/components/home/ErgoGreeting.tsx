"use client"

import { ErgoIntro } from "@/components/home/ErgoIntro"
import { ErgoTipBubble } from "@/components/ui/ErgoTipBubble"
import { useErgoIntroSeen } from "@/hooks/useErgoIntroSeen"
import type { ErgoTip } from "@/lib/ergoTip"

export function ErgoGreeting({ tip }: { tip: ErgoTip }) {
  const seen = useErgoIntroSeen()
  return seen ? <ErgoTipBubble tip={tip} /> : <ErgoIntro />
}
