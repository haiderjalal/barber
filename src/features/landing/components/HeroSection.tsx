"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { Scissors } from "lucide-react";

import { ArrowRelay } from "@/components/shared/ArrowRelay";
import { InstallAppButton } from "@/components/shared/InstallAppButton";
import { RollText } from "@/components/shared/RollText";
import { buttonClasses } from "@/components/ui/Button";
import type { ShopQueueStatus } from "@/features/queue/queueService";

import { LiveQueueCard } from "./LiveQueueCard";

interface HeroSectionProps {
  initialStatus: ShopQueueStatus;
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function HeroSection({ initialStatus }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* Blueprint grid, faded out toward the edges so it reads as texture rather than lines. */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(246_239_226/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(246_239_226/0.05)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]" />
        {/* Halftone dots in the corner, echoing the print look of barber-shop signage. */}
        <div className="absolute -right-6 top-16 size-80 bg-[radial-gradient(circle,rgb(214_162_74/0.5)_1.3px,transparent_1.8px)] bg-[size:18px_18px] opacity-70 [mask-image:radial-gradient(circle,black_15%,transparent_70%)]" />
        <motion.div
          className="absolute -left-32 top-10 size-[28rem] rounded-full bg-gold/15 blur-3xl"
          animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -right-20 bottom-0 size-[24rem] rounded-full bg-pole-red/20 blur-3xl"
          animate={{ x: [0, -36, 0], y: [0, -24, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-5 py-20 sm:py-28 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={0}
            className="inline-flex items-center gap-3 rounded-full border border-gold/30 bg-gold/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold"
          >
            <Scissors className="size-3.5" aria-hidden="true" />
            Book a time · Track your place · Get notified
          </motion.p>

          {/* Masked reveal: the headline is uncovered from top to bottom instead of fading in. */}
          <motion.h1
            initial={{ clipPath: "inset(0 0 100% 0)", y: 16 }}
            animate={{ clipPath: "inset(0 0 0% 0)", y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 font-display text-5xl leading-[1.05] text-cream sm:text-6xl lg:text-7xl"
          >
            Sharp cuts. <span className="text-shine">Zero</span> waiting around.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={0.2}
            className="mt-7 max-w-xl text-lg leading-relaxed text-muted"
          >
            Pick a time slot and get your queue number instantly. Watch your place move up live, and get an alert
            the moment you&apos;re next.
          </motion.p>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={0.3}
            className="mt-10 flex flex-wrap gap-4"
          >
            <Link href="/book" className={buttonClasses({ size: "lg" })}>
              <RollText text="Book your slot" />
              <ArrowRelay />
            </Link>
            <Link href="/#services" className={buttonClasses({ variant: "secondary", size: "lg" })}>
              View services
            </Link>
            <InstallAppButton />
          </motion.div>
        </div>

        <div className="flex justify-center lg:justify-end">
          <LiveQueueCard initialStatus={initialStatus} />
        </div>
      </div>
    </section>
  );
}
