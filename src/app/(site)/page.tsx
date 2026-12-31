import Link from "next/link";

import { SHOP_NAME } from "@/config/shop";
import { buttonClasses } from "@/components/ui/Button";
import { RollText } from "@/components/shared/RollText";
import { Reveal } from "@/components/shared/Reveal";
import { getShopQueueStatus } from "@/features/queue/queueService";
import { HeroSection } from "@/features/landing/components/HeroSection";
import { HowItWorksSection } from "@/features/landing/components/HowItWorksSection";
import { ServicesSection } from "@/features/landing/components/ServicesSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const queueStatus = await getShopQueueStatus();

  return (
    <main>
      <HeroSection initialStatus={queueStatus} />
      <ServicesSection />
      <HowItWorksSection />

      <section className="mx-auto max-w-6xl px-5 pb-10">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-gold/30 bg-linear-to-br from-gold/20 via-surface to-surface px-8 py-14 text-center sm:px-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 size-80 -translate-x-1/2 rounded-full bg-gold/20 blur-3xl"
            />
            <h2 className="relative font-display text-4xl text-cream sm:text-5xl">Ready for your next cut?</h2>
            <p className="relative mx-auto mt-4 max-w-xl text-muted">
              Reserve a slot at {SHOP_NAME} in under a minute. We&apos;ll keep your place in line.
            </p>
            <Link href="/book" className={buttonClasses({ size: "lg", className: "relative mt-9" })}>
              <RollText text="Book your slot" />
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
