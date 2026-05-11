import { describe, expect, it } from "vitest";

import { defaultCoupons, defaultServices } from "@/src/lib/default-data";
import { quoteBooking } from "@/src/lib/pricing";

describe("quoteBooking", () => {
  it("应正确计算基础价格、体型附加费和上门附加费", () => {
    const result = quoteBooking(
      {
        serviceSlug: "deep-clean",
        petSize: "LARGE",
        serviceMode: "HOME",
        couponCode: ""
      },
      defaultServices,
      defaultCoupons
    );

    expect(result.serviceBasePrice).toBe(168);
    expect(result.sizeSurcharge).toBe(60);
    expect(result.modeSurcharge).toBe(40);
    expect(result.discountAmount).toBe(0);
    expect(result.totalAmount).toBe(268);
  });

  it("应对有效优惠券应用减免金额", () => {
    const result = quoteBooking(
      {
        serviceSlug: "basic-clean",
        petSize: "SMALL",
        serviceMode: "STORE",
        couponCode: "new20"
      },
      defaultServices,
      defaultCoupons
    );

    expect(result.discountAmount).toBe(20);
    expect(result.totalAmount).toBe(68);
    expect(result.appliedCouponCode).toBe("NEW20");
  });
});
