import { ErgoTipBubble } from "@/components/ui/ErgoTipBubble"
import { focusErgoTip } from "@/lib/ergoMoments"
import type { ScoreboardTopic } from "@/services/stats.service"

type FocusTipProps = {
  topic: ScoreboardTopic
  targetSeconds: number
}

export function FocusTip({ topic, targetSeconds }: FocusTipProps) {
  return <ErgoTipBubble tip={focusErgoTip(topic, targetSeconds)} href={`/training/${topic.slug}`} />
}
