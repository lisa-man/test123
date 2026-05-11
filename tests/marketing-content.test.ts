import { describe, expect, it } from "vitest";

import { defaultCoupons, defaultServices } from "@/src/lib/default-data";
import {
  couponPromos,
  experienceExamples,
  getServiceDecisionGuide,
  scenarioRecommendations,
  serviceDecisionGuides,
  trustPromises
} from "@/src/lib/marketing-content";

function expectUniqueIds(items: Array<{ id: string }>) {
  expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
}

function expectNonEmptyText(value: string) {
  expect(value.trim()).toMatch(/\S/);
}

describe("marketing content", () => {
  it("为每个默认服务提供下单决策辅助内容", () => {
    const missingServiceSlugs = defaultServices
      .filter((service) => !getServiceDecisionGuide(service.slug))
      .map((service) => service.slug);

    expect(missingServiceSlugs).toEqual([]);
    expect(serviceDecisionGuides).toHaveLength(defaultServices.length);

    for (const service of defaultServices) {
      const guide = getServiceDecisionGuide(service.slug);

      expect(guide?.badge).toMatch(/\S/);
      expect(guide?.suitableFor.length).toBeGreaterThanOrEqual(3);
      expect(guide?.includes.length).toBeGreaterThanOrEqual(3);
      expect(guide?.decisionHint).toMatch(/\S/);
    }
  });

  it("提供首页转化模块需要的静态内容", () => {
    const activeCoupons = defaultCoupons.filter((coupon) => coupon.active);
    const defaultServiceSlugs = new Set(defaultServices.map((service) => service.slug));

    expect(scenarioRecommendations).toHaveLength(4);
    expect(experienceExamples).toHaveLength(3);
    expect(trustPromises).toHaveLength(4);

    expectUniqueIds(scenarioRecommendations);
    expectUniqueIds(experienceExamples);
    expectUniqueIds(trustPromises);

    for (const scenario of scenarioRecommendations) {
      expectNonEmptyText(scenario.title);
      expectNonEmptyText(scenario.description);
      expectNonEmptyText(scenario.recommendedServiceName);
      expectNonEmptyText(scenario.ctaLabel);
      expect(defaultServiceSlugs.has(scenario.recommendedServiceSlug)).toBe(true);
    }

    for (const example of experienceExamples) {
      expectNonEmptyText(example.petProfile);
      expectNonEmptyText(example.petName);
      expectNonEmptyText(example.quote);
      expect(example.tags.length).toBeGreaterThan(0);
      for (const tag of example.tags) {
        expectNonEmptyText(tag);
      }
    }

    for (const promise of trustPromises) {
      expectNonEmptyText(promise.title);
      expectNonEmptyText(promise.description);
    }

    expect(couponPromos.map((coupon) => coupon.code)).toEqual(activeCoupons.map((coupon) => coupon.code));

    for (const coupon of activeCoupons) {
      const promo = couponPromos.find((item) => item.code === coupon.code);

      expect(promo?.name).toBe(coupon.name);
      expect(promo?.description).toBe(coupon.description);
      expect(promo?.displayValue).toMatch(/^立减 \d+ 元$/);
    }
  });
});
