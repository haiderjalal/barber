import { NextResponse } from "next/server";

import { getShopQueueStatus, type ShopQueueStatus } from "@/features/queue/queueService";
import type { ApiResponse } from "@/lib/result";

export const dynamic = "force-dynamic";

/** Public, anonymous summary of today's queue for the home page ticker. */
export async function GET(): Promise<NextResponse> {
  const status = await getShopQueueStatus();
  return NextResponse.json<ApiResponse<ShopQueueStatus>>({ success: true, data: status });
}
