import { NextResponse } from "next/server";

import { getOrderByNo, updateOrderPaymentMethod } from "@/src/lib/data";
import { paymentMethodLabels, paymentQrMap } from "@/src/lib/default-data";
import { paymentMethodSchema } from "@/src/lib/validation";

export async function POST(
  request: Request,
  context: { params: Promise<{ orderNo: string }> }
) {
  const { orderNo } = await context.params;
  const payload = await request.json();
  const parsed = paymentMethodSchema.safeParse(payload.paymentMethod);

  if (!parsed.success) {
    return NextResponse.json({ error: "支付方式不合法" }, { status: 400 });
  }

  const order = await getOrderByNo(orderNo);

  if (!order) {
    return NextResponse.json({ error: "订单不存在" }, { status: 404 });
  }

  const updated = await updateOrderPaymentMethod(orderNo, parsed.data);

  if (!updated) {
    return NextResponse.json({ error: "订单不存在" }, { status: 404 });
  }

  return NextResponse.json({
    orderNo: updated.orderNo,
    paymentMethod: updated.paymentMethod,
    paymentLabel: paymentMethodLabels[updated.paymentMethod],
    qrUrl: paymentQrMap[updated.paymentMethod]
  });
}
