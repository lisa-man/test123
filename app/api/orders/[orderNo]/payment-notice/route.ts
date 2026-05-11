import { redirect } from "next/navigation";

import { markOrderAsPaidNotice } from "@/src/lib/data";

export async function POST(
  _request: Request,
  context: { params: Promise<{ orderNo: string }> }
) {
  const { orderNo } = await context.params;

  await markOrderAsPaidNotice(orderNo);

  redirect(`/orders/${orderNo}`);
}
