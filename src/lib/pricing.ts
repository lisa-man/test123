import type { BookingDraft, CouponSeed, PetSize, ServiceMode, ServiceSeed } from "@/src/lib/domain";

const sizeSurchargeMap: Record<PetSize, number> = {
  SMALL: 0,
  MEDIUM: 30,
  LARGE: 60
};

const serviceModeSurchargeMap: Record<ServiceMode, number> = {
  STORE: 0,
  HOME: 40
};

export type QuoteResult = {
  serviceBasePrice: number;
  sizeSurcharge: number;
  modeSurcharge: number;
  discountAmount: number;
  totalAmount: number;
  appliedCouponCode?: string;
};

export function quoteBooking(
  input: Pick<BookingDraft, "serviceSlug" | "petSize" | "serviceMode" | "couponCode">,
  services: ServiceSeed[],
  coupons: CouponSeed[]
): QuoteResult {
  const service = services.find((item) => item.slug === input.serviceSlug);

  if (!service) {
    throw new Error("未找到对应的服务项目");
  }

  const coupon = input.couponCode
    ? coupons.find((item) => item.code.toUpperCase() === input.couponCode?.trim().toUpperCase() && item.active)
    : undefined;

  const serviceBasePrice = service.basePrice;
  const sizeSurcharge = sizeSurchargeMap[input.petSize];
  const modeSurcharge = serviceModeSurchargeMap[input.serviceMode];
  const rawTotal = serviceBasePrice + sizeSurcharge + modeSurcharge;
  const discountAmount = coupon ? Math.min(rawTotal, coupon.discountAmount) : 0;

  return {
    serviceBasePrice,
    sizeSurcharge,
    modeSurcharge,
    discountAmount,
    totalAmount: Math.max(0, rawTotal - discountAmount),
    appliedCouponCode: coupon?.code
  };
}
