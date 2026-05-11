export const petTypes = ["DOG", "CAT"] as const;
export const petSizes = ["SMALL", "MEDIUM", "LARGE"] as const;
export const serviceModes = ["STORE", "HOME"] as const;
export const paymentMethods = ["WECHAT_QR", "ALIPAY_QR"] as const;
export const orderStatuses = [
  "PENDING_PAYMENT",
  "AWAITING_MANUAL_CONFIRMATION",
  "BOOKED",
  "CANCELLED"
] as const;

export type PetType = (typeof petTypes)[number];
export type PetSize = (typeof petSizes)[number];
export type ServiceMode = (typeof serviceModes)[number];
export type PaymentMethod = (typeof paymentMethods)[number];
export type OrderStatus = (typeof orderStatuses)[number];

export type ServiceSeed = {
  slug: string;
  name: string;
  description: string;
  highlight: string;
  basePrice: number;
  durationMinutes: number;
};

export type CouponSeed = {
  code: string;
  name: string;
  description: string;
  discountAmount: number;
  active: boolean;
};

export type BookingDraft = {
  serviceSlug: string;
  petType: PetType;
  petName: string;
  breed: string;
  petAgeGroup: string;
  petSize: PetSize;
  serviceMode: ServiceMode;
  appointmentDate: string;
  appointmentSlot: string;
  addressLine?: string;
  contactName: string;
  contactPhone: string;
  notes?: string;
  couponCode?: string;
  paymentMethod: PaymentMethod;
};
