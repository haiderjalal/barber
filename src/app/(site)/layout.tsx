import type { ReactNode } from "react";

import { CustomerTabBar } from "@/components/shared/CustomerTabBar";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";

/** Public customer pages share the header, footer and phone tab bar. Barber pages use their own layout. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      {/* Leave room under the content for the phone tab bar. */}
      <div className="pb-24 md:pb-0">{children}</div>
      <SiteFooter />
      <CustomerTabBar />
    </>
  );
}
