import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { bookingIdSchema } from "@/features/booking/schemas";
import { QueueTracker } from "@/features/queue/components/QueueTracker";
import { getQueueSnapshot } from "@/features/queue/queueService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your queue number",
  description: "Live position in the queue and alerts when it's your turn.",
  robots: { index: false, follow: false },
};

interface QueuePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ booked?: string | string[] }>;
}

export default async function QueuePage({ params, searchParams }: QueuePageProps) {
  const [{ id }, { booked }] = await Promise.all([params, searchParams]);
  const parsedId = bookingIdSchema.safeParse(id);
  if (!parsedId.success) {
    notFound();
  }

  const snapshot = await getQueueSnapshot(parsedId.data);
  if (!snapshot) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
      <QueueTracker initialSnapshot={snapshot} justBooked={booked === "1"} />
    </main>
  );
}
