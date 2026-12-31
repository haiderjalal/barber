import { Clock, Scissors } from "lucide-react";

import { SERVICES } from "@/config/shop";
import { Reveal } from "@/components/shared/Reveal";

import { TiltCard } from "./TiltCard";

export function ServicesSection() {
  return (
    <section id="services" aria-labelledby="services-title" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
      <Reveal>
        <p className="text-sm uppercase tracking-[0.3em] text-gold">Services</p>
        <h2 id="services-title" className="mt-3 font-display text-4xl text-cream sm:text-5xl">
          Tailored to every cut
        </h2>
      </Reveal>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {SERVICES.map((service, index) => (
          <Reveal key={service.id} delay={index * 0.1}>
            <TiltCard className="h-full">
              <article className="group h-full rounded-3xl border border-line bg-surface p-8 transition-all duration-500 hover:-translate-y-1 hover:border-gold/50 hover:shadow-[0_30px_60px_-30px_rgba(214,162,74,0.5)]">
                <div className="mb-6 grid size-12 place-items-center rounded-2xl bg-gold/10 text-gold transition-colors duration-500 group-hover:bg-gold group-hover:text-ink">
                  <Scissors className="size-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl text-cream">{service.name}</h3>
                <p className="mt-3 leading-relaxed text-muted">{service.description}</p>
                <p className="mt-6 flex items-center gap-2 text-sm font-medium text-gold">
                  <Clock className="size-4" aria-hidden="true" />
                  {service.durationMinutes} minutes
                </p>
              </article>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
