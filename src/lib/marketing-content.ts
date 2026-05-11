import type { CouponSeed, ServiceSeed } from "@/src/lib/domain";

import { defaultCoupons } from "@/src/lib/default-data";

export type ServiceDecisionGuide = {
  serviceSlug: ServiceSeed["slug"];
  badge: string;
  suitableFor: string[];
  includes: string[];
  decisionHint: string;
};

export type ScenarioRecommendation = {
  id: string;
  title: string;
  description: string;
  recommendedServiceSlug: ServiceSeed["slug"];
  recommendedServiceName: string;
  ctaLabel: string;
};

export type ExperienceExample = {
  id: string;
  petProfile: string;
  petName: string;
  quote: string;
  tags: string[];
};

export type TrustPromise = {
  id: string;
  title: string;
  description: string;
};

export type CouponPromo = Pick<CouponSeed, "code" | "name" | "description"> & {
  displayValue: string;
};

export const serviceDecisionGuides: ServiceDecisionGuide[] = [
  {
    serviceSlug: "basic-clean",
    badge: "新客首选",
    suitableFor: ["首次体验", "日常清洁", "轻微异味"],
    includes: ["温和清洁", "吹干护理", "基础梳毛", "耳部清理"],
    decisionHint: "适合每月常规护理，先建立宠物对洗护流程的安全感。"
  },
  {
    serviceSlug: "deep-clean",
    badge: "换季推荐",
    suitableFor: ["掉毛明显", "异味明显", "毛发打结"],
    includes: ["深层清洁", "毛结梳理", "异味管理", "护理加强"],
    decisionHint: "适合换季、运动后或较久未洗护的宠物。"
  },
  {
    serviceSlug: "beauty-grooming",
    badge: "精致护理",
    suitableFor: ["节日前护理", "拍照聚会", "外观造型"],
    includes: ["造型修整", "顺毛护理", "高光护理", "细节整理"],
    decisionHint: "适合希望宠物外观更精致、毛发状态更蓬松顺滑的家庭。"
  },
  {
    serviceSlug: "cat-special",
    badge: "猫咪专护",
    suitableFor: ["猫咪专属", "胆小敏感", "毛球期护理"],
    includes: ["低刺激清洁", "安抚洗护", "柔和吹护", "毛球期护理"],
    decisionHint: "适合对环境和声音更敏感、需要更温和流程的猫咪。"
  }
];

export const scenarioRecommendations: ScenarioRecommendation[] = [
  {
    id: "seasonal-shedding",
    title: "最近掉毛明显",
    description: "换季、毛发打结或家里浮毛增多时，优先选择清洁和护理步骤更完整的套餐。",
    recommendedServiceSlug: "deep-clean",
    recommendedServiceName: "深度清洁",
    ctaLabel: "预约深度清洁"
  },
  {
    id: "first-visit",
    title: "刚接回家或第一次洗护",
    description: "先从流程更轻的基础洗护开始，让宠物熟悉环境和护理节奏。",
    recommendedServiceSlug: "basic-clean",
    recommendedServiceName: "基础洗护",
    ctaLabel: "预约基础洗护"
  },
  {
    id: "photo-ready",
    title: "准备拍照或节日前护理",
    description: "需要外观状态更蓬松、毛发更顺滑时，选择带造型修整的护理。",
    recommendedServiceSlug: "beauty-grooming",
    recommendedServiceName: "美毛护理",
    ctaLabel: "预约美毛护理"
  },
  {
    id: "sensitive-cat",
    title: "怕吹风、胆小或皮肤敏感",
    description: "选择更低刺激的猫咪专护，并在备注中提前说明敏感点，方便服务前确认。",
    recommendedServiceSlug: "cat-special",
    recommendedServiceName: "猫咪专护",
    ctaLabel: "预约猫咪专护"
  }
];

export const experienceExamples: ExperienceExample[] = [
  {
    id: "corgi-home-service",
    petProfile: "柯基 · 中型犬",
    petName: "土豆",
    quote: "上门洗护前会确认地址和宠物状态，价格下单前就能看到，没有临时加价的压力。",
    tags: ["上门服务", "价格透明", "狗狗家庭"]
  },
  {
    id: "ragdoll-sensitive",
    petProfile: "布偶猫 · 长毛猫",
    petName: "奶油",
    quote: "第一次洗护最担心猫咪紧张，提前备注怕吹风后，服务说明更清楚，心里踏实很多。",
    tags: ["猫咪专护", "敏感宠物", "新客体验"]
  },
  {
    id: "poodle-grooming",
    petProfile: "贵宾犬 · 小型犬",
    petName: "可可",
    quote: "节日前想做精致一点的护理，套餐差异和预计时长写得清楚，选择起来很省心。",
    tags: ["造型护理", "节日前护理", "决策清晰"]
  }
];

export const trustPromises: TrustPromise[] = [
  {
    id: "transparent-pricing",
    title: "价格下单前确认",
    description: "预约前即可看到基础价、体型附加费、上门附加费和优惠金额。"
  },
  {
    id: "manual-confirmation",
    title: "服务前人工确认",
    description: "提交订单后，工作人员会根据备注确认宠物状态和服务细节。"
  },
  {
    id: "sensitive-notes",
    title: "敏感宠物可备注",
    description: "怕吹风、皮肤敏感、胆小、老年宠物都可以提前说明。"
  },
  {
    id: "payment-followup",
    title: "支付后人工跟进",
    description: "扫码支付后点击“我已支付”，订单进入人工确认流程。"
  }
];

function toDisplayDiscountAmount(discountAmount: number) {
  return Math.max(0, Math.trunc(discountAmount));
}

export const couponPromos: CouponPromo[] = defaultCoupons
  .filter((coupon) => coupon.active)
  .map((coupon) => ({
    code: coupon.code,
    name: coupon.name,
    description: coupon.description,
    displayValue: `立减 ${toDisplayDiscountAmount(coupon.discountAmount)} 元`
  }));

export function getServiceDecisionGuide(serviceSlug: ServiceSeed["slug"]) {
  return serviceDecisionGuides.find((guide) => guide.serviceSlug === serviceSlug) ?? null;
}
