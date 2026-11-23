import { NextResponse } from "next/server";

import { getDayAvailability } from "@/features/booking/bookingService";
import { dateSchema } from "@/features/booking/schemas";
import type { DayAvailability } from "@/features/booking/types";
import type { ApiResponse } from "@/lib/result";

export const dynamic = "force-dynamic";

/** Time slots and remaining capacity for one date. */
export async function GET(request: Request): Promise<NextResponse> {
  const date = new URL(request.url).searchParams.get("date");
  const parsedDate = dateSchema.safeParse(date);
  if (!parsedDate.success) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, message: "Choose a valid date." },
      { status: 400 },
    );
  }

  const availability = await getDayAvailability(parsedDate.data);
  return NextResponse.json<ApiResponse<DayAvailability>>({ success: true, data: availability });
}
