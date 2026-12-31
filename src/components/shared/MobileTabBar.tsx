"use client";

import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

export interface TabItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Also mark the tab active for any path under href, for example /queue/<id> under "My ticket". */
  matchPrefix?: string;
}

interface MobileTabBarProps {
  label: string;
  items: readonly TabItem[];
}

function isActive(pathname: string, item: TabItem): boolean {
  if (pathname === item.href) {
    return true;
  }
  return item.matchPrefix ? pathname.startsWith(item.matchPrefix) : false;
}

/** Bottom navigation for phones. Hidden on larger screens, where the header navigation is used instead. */
export function MobileTabBar({ label, items }: MobileTabBarProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label={label}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line/60 bg-ink/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <ul className="mx-auto flex max-w-md">
        {items.map((item) => {
          const active = isActive(pathname, item);
          const Icon = item.icon;
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-14 flex-col items-center justify-center gap-1 py-2 text-xs font-medium transition-colors",
                  active ? "text-gold" : "text-muted hover:text-cream",
                )}
              >
                {/* One pill shared by all tabs. Its layoutId makes it stretch from the old tab to the new one. */}
                {active ? (
                  <motion.span
                    layoutId="mobile-tab-pill"
                    className="absolute inset-x-3 inset-y-1.5 -z-10 rounded-2xl bg-gold/12"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                ) : null}
                <Icon className="size-5" aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
