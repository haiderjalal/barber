import { NextResponse } from "next/server";

import { bookingIdSchema } from "@/features/booking/schemas";
import { getQueueSnapshot } from "@/features/queue/queueService";
import type { ApiResponse } from "@/lib/result";

export const dynamic = "force-dynamic";

interface QueueRouteContext {
  params: Promise<{ id: string }>;
}

/** Live queue position for one booking. Polled by the customer's tracking page. */
export async function GET(_request: Request, context: QueueRouteContext): Promise<NextResponse> {
  const { id } = await context.params;
  const parsedId = bookingIdSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, message: "Booking not found." },
      { status: 404 },
    );
  }

  const snapshot = await getQueueSnapshot(parsedId.data);
  if (!snapshot) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, message: "Booking not found." },
      { status: 404 },
    );
  }

  return NextResponse.json<ApiResponse<typeof snapshot>>({ success: true, data: snapshot });
}
