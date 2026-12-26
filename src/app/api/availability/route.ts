import { NextResponse } from "next/server";
import { z } from "zod";

import { getDayAvailability } from "@/features/booking/bookingService";
import { dateSchema } from "@/features/booking/schemas";
import type { DayAvailability } from "@/features/booking/types";
import type { ApiResponse } from "@/lib/result";

export const dynamic = "force-dynamic";

const barberIdSchema = z.uuid("Choose a barber.");

/** Time slots and remaining capacity for one barber on one date. */
export async function GET(request: Request): Promise<NextResponse> {
  const params = new URL(request.url).searchParams;
  const parsedDate = dateSchema.safeParse(params.get("date"));
  const parsedBarberId = barberIdSchema.safeParse(params.get("barberId"));
  if (!parsedDate.success || !parsedBarberId.success) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, message: "Choose a valid barber and date." },
      { status: 400 },
    );
  }

  const availability = await getDayAvailability(parsedBarberId.data, parsedDate.data);
  return NextResponse.json<ApiResponse<DayAvailability>>({ success: true, data: availability });
}
