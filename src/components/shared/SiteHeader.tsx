import Link from "next/link";

import { Scissors } from "lucide-react";

import { SHOP_NAME } from "@/config/shop";
import { RollText } from "@/components/shared/RollText";
import { buttonClasses } from "@/components/ui/Button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-ink/70 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-5">
        <Link href="/" className="group flex items-center gap-3 rounded-full">
          <span className="grid size-10 place-items-center rounded-full bg-gold text-ink transition-transform duration-300 group-hover:rotate-12">
            <Scissors className="size-5" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-semibold tracking-wide">{SHOP_NAME}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 text-sm text-muted md:flex">
          <Link href="/#services" className="link-underline transition-colors hover:text-cream">
            Services
          </Link>
          <Link href="/#how-it-works" className="link-underline transition-colors hover:text-cream">
            How it works
          </Link>
        </nav>

        <Link href="/book" className={buttonClasses({ size: "sm" })}>
          <RollText text="Book a slot" />
        </Link>
      </div>
    </header>
  );
}
