import Link from "next/link";

import { CLOSING_MINUTES, OPENING_MINUTES, SHOP_NAME } from "@/config/shop";
import { formatTime12h, fromMinutes } from "@/lib/time";

export function SiteFooter() {
  const hours = `${formatTime12h(fromMinutes(OPENING_MINUTES))} to ${formatTime12h(fromMinutes(CLOSING_MINUTES))}`;

  return (
    <footer className="mt-28 border-t border-line/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-base text-cream">{SHOP_NAME}</p>
          <p className="mt-1">Open daily, {hours}.</p>
        </div>
        <Link href="/admin/login" className="link-underline w-fit transition-colors hover:text-cream">
          Barber sign in
        </Link>
      </div>
    </footer>
  );
}
