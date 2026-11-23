import { BellRing, CalendarClock, Ticket } from "lucide-react";

import { Reveal } from "@/components/shared/Reveal";

const STEPS = [
  {
    icon: CalendarClock,
    title: "Choose your time",
    description: "Pick a service, a day and an open slot. Your estimated turn time updates as you book.",
  },
  {
    icon: Ticket,
    title: "Get your number",
    description: "You receive a queue number straight away. Track how many people are ahead of you, live.",
  },
  {
    icon: BellRing,
    title: "Come in when called",
    description: "We alert you when you're next. Head over and the barber will be ready for you.",
  },
] as const;

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-title"
      className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20"
    >
      <Reveal>
        <p className="text-sm uppercase tracking-[0.3em] text-gold">How it works</p>
        <h2 id="how-title" className="mt-3 font-display text-4xl text-cream sm:text-5xl">
          Three steps. No standing in line.
        </h2>
      </Reveal>

      <div className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
        <div
          aria-hidden="true"
          className="absolute left-8 right-8 top-7 hidden h-px bg-linear-to-r from-transparent via-gold/50 to-transparent md:block"
        />
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <Reveal key={step.title} delay={index * 0.15}>
              <article>
                <div className="relative mb-6 grid size-14 place-items-center rounded-2xl border border-gold/40 bg-ink text-gold shadow-[0_0_30px_-8px_rgba(214,162,74,0.6)]">
                  <Icon className="size-6" aria-hidden="true" />
                  <span className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-gold text-xs font-bold text-ink">
                    {index + 1}
                  </span>
                </div>
                <h3 className="font-display text-2xl text-cream">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{step.description}</p>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
