import { NextResponse } from "next/server";

import { createOrderRecord, getCouponsWithFallback, getServicesWithFallback } from "@/src/lib/data";
import { generateOrderNo, toAppointmentDateTime } from "@/src/lib/orders";
import { quoteBooking } from "@/src/lib/pricing";
import { orderInputSchema } from "@/src/lib/validation";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = orderInputSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "请求参数不合法" },
        { status: 400 }
      );
    }

    const [services, coupons] = await Promise.all([getServicesWithFallback(), getCouponsWithFallback()]);
    const service = services.find((item) => item.slug === parsed.data.serviceSlug);

    if (!service) {
      return NextResponse.json({ error: "未找到对应服务项目" }, { status: 400 });
    }

    const quote = quoteBooking(parsed.data, services, coupons);
    const orderNo = generateOrderNo();
    const appointmentDateTime = toAppointmentDateTime(parsed.data.appointmentDate, parsed.data.appointmentSlot);

    const serviceId = "id" in service && typeof service.id === "string" ? service.id : null;

    const order = await createOrderRecord({
      orderNo,
      serviceSlug: service.slug,
      serviceName: service.name,
      serviceDescription: service.description,
      serviceId,
      petType: parsed.data.petType,
      petName: parsed.data.petName.trim(),
      breed: parsed.data.breed.trim(),
      petAgeGroup: parsed.data.petAgeGroup.trim(),
      petSize: parsed.data.petSize,
      serviceMode: parsed.data.serviceMode,
      appointmentDateTime,
      addressLine: parsed.data.addressLine?.trim() || null,
      contactName: parsed.data.contactName.trim(),
      contactPhone: parsed.data.contactPhone.trim(),
      notes: parsed.data.notes?.trim() || null,
      couponCode: quote.appliedCouponCode ?? null,
      serviceBasePrice: quote.serviceBasePrice,
      sizeSurcharge: quote.sizeSurcharge,
      modeSurcharge: quote.modeSurcharge,
      discountAmount: quote.discountAmount,
      totalAmount: quote.totalAmount,
      paymentMethod: parsed.data.paymentMethod
    });

    return NextResponse.json({
      orderNo: order.orderNo,
      status: order.status
    });
  } catch (error) {
    console.error("create-order-failed", error);
    return NextResponse.json({ error: "订单提交失败，请稍后重试。" }, { status: 500 });
  }
}
