import { motion } from "motion/react";
import { BellRing, CheckCircle2, CircleSlash, Hourglass, UserX } from "lucide-react";

import { cn } from "@/lib/utils";

import type { QueueSnapshot, QueueStage } from "../queueRules";

interface StageContent {
  title: string;
  body: string;
  tone: "neutral" | "gold" | "success" | "muted" | "danger";
  icon: typeof BellRing;
}

function describePeopleAhead(count: number): string {
  if (count === 0) {
    return "Nobody is ahead of you.";
  }
  return count === 1 ? "1 person is ahead of you." : `${count} people are ahead of you.`;
}

function getStageContent(stage: QueueStage, peopleAhead: number): StageContent {
  switch (stage) {
    case "waiting":
      return {
        title: "You're in the queue",
        body: `${describePeopleAhead(peopleAhead)} We'll alert you when you're next.`,
        tone: "neutral",
        icon: Hourglass,
      };
    case "next":
      return {
        title: "You're next!",
        body: "Please head to the shop now. Your turn is coming up.",
        tone: "gold",
        icon: BellRing,
      };
    case "your_turn":
      return {
        title: "It's your turn",
        body: "Please come to the counter now.",
        tone: "success",
        icon: CheckCircle2,
      };
    case "completed":
      return {
        title: "Thanks for visiting",
        body: "We hope you love the cut. See you next time.",
        tone: "muted",
        icon: CheckCircle2,
      };
    case "no_show":
      return {
        title: "Marked as missed",
        body: "This booking was marked as a no-show. Contact the shop if this is a mistake.",
        tone: "danger",
        icon: UserX,
      };
    case "cancelled":
      return {
        title: "Booking cancelled",
        body: "This booking has been cancelled. You can reserve a new slot any time.",
        tone: "muted",
        icon: CircleSlash,
      };
  }
}

const TONE_CLASSES: Record<StageContent["tone"], string> = {
  neutral: "border-line bg-surface text-cream",
  gold: "border-gold/60 bg-gold/10 text-cream shadow-[0_0_50px_-12px_rgba(214,162,74,0.8)]",
  success: "border-success/50 bg-success/10 text-cream shadow-[0_0_50px_-12px_rgba(63,207,142,0.6)]",
  muted: "border-line bg-surface text-muted",
  danger: "border-danger/40 bg-danger/10 text-cream",
};

const ICON_TONE_CLASSES: Record<StageContent["tone"], string> = {
  neutral: "bg-white/5 text-gold",
  gold: "bg-gold text-ink",
  success: "bg-success text-ink",
  muted: "bg-white/5 text-muted",
  danger: "bg-danger/20 text-danger",
};

export function StageBanner({ snapshot }: { snapshot: Pick<QueueSnapshot, "stage" | "peopleAhead" | "estimatedTurnTime"> }) {
  const content = getStageContent(snapshot.stage, snapshot.peopleAhead);
  const Icon = content.icon;
  const isPulsing = snapshot.stage === "next" || snapshot.stage === "your_turn";

  return (
    <motion.section
      key={snapshot.stage}
      aria-live="polite"
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn("relative overflow-hidden rounded-3xl border p-6 sm:p-8", TONE_CLASSES[content.tone])}
    >
      <div className="flex items-start gap-5">
        <div className="relative shrink-0">
          {isPulsing ? (
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-2xl bg-gold/40 animate-pulse-ring"
            />
          ) : null}
          <span
            className={cn(
              "relative grid size-14 place-items-center rounded-2xl",
              ICON_TONE_CLASSES[content.tone],
            )}
          >
            {/* The icon swaps with a blur-to-sharp crossfade each time the stage changes. */}
            <motion.span
              className="grid place-items-center"
              initial={{ opacity: 0, scale: 0.6, filter: "blur(6px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ type: "spring", stiffness: 360, damping: 24 }}
            >
              <Icon className="size-7" aria-hidden="true" />
            </motion.span>
          </span>
        </div>
        <div className="min-w-0">
          <h2 className="font-display text-2xl sm:text-3xl">{content.title}</h2>
          <p className="mt-2 leading-relaxed text-muted">{content.body}</p>
          {snapshot.estimatedTurnTime ? (
            <p className="mt-3 text-sm text-cream/90">
              Estimated turn: <span className="font-semibold text-gold">{snapshot.estimatedTurnTime}</span>
            </p>
          ) : null}
        </div>
      </div>
    </motion.section>
  );
}
