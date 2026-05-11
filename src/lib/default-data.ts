import type { CouponSeed, PaymentMethod, ServiceSeed } from "@/src/lib/domain";

export const defaultServices: ServiceSeed[] = [
  {
    slug: "basic-clean",
    name: "基础洗护",
    description: "适合日常清洁护理，包含洗浴、吹干、基础梳毛和耳部清洁。",
    highlight: "清爽焕新",
    basePrice: 88,
    durationMinutes: 60
  },
  {
    slug: "deep-clean",
    name: "深度清洁",
    description: "针对毛发打结、异味明显或换季护理场景，增加深层清洁与护理步骤。",
    highlight: "异味管理",
    basePrice: 168,
    durationMinutes: 90
  },
  {
    slug: "beauty-grooming",
    name: "美毛护理",
    description: "包含造型修整、毛发顺护和高光护理，适合注重外观状态的宠物家庭。",
    highlight: "造型护理",
    basePrice: 228,
    durationMinutes: 120
  },
  {
    slug: "cat-special",
    name: "猫咪专护",
    description: "面向猫咪的低刺激洗护流程，强调安抚、柔和吹护和毛球期护理。",
    highlight: "低刺激流程",
    basePrice: 138,
    durationMinutes: 75
  }
];

export const defaultCoupons: CouponSeed[] = [
  {
    code: "NEW20",
    name: "新客礼遇",
    description: "新用户预约可立减 20 元。",
    discountAmount: 20,
    active: true
  },
  {
    code: "BATH50",
    name: "洗护升级券",
    description: "深度护理订单可立减 50 元。",
    discountAmount: 50,
    active: true
  }
];

export const paymentQrMap: Record<PaymentMethod, string> = {
  WECHAT_QR: "/payments/wechat-qr.svg",
  ALIPAY_QR: "/payments/alipay-qr.svg"
};

export const serviceModeLabels = {
  STORE: "到店服务",
  HOME: "上门服务"
} as const;

export const paymentMethodLabels = {
  WECHAT_QR: "微信扫码支付",
  ALIPAY_QR: "支付宝扫码支付"
} as const;

export const orderStatusLabels = {
  PENDING_PAYMENT: "待支付",
  AWAITING_MANUAL_CONFIRMATION: "待人工确认",
  BOOKED: "预约已确认",
  CANCELLED: "已取消"
} as const;

export const petTypeLabels = {
  DOG: "狗狗",
  CAT: "猫咪"
} as const;

export const petSizeLabels = {
  SMALL: "小型",
  MEDIUM: "中型",
  LARGE: "大型"
} as const;
