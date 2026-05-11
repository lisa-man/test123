import type { Order, PaymentMethod, Service } from "@prisma/client";

import { prisma } from "@/src/lib/prisma";
import { defaultCoupons, defaultServices } from "@/src/lib/default-data";
import { readLocalOrders, writeLocalOrders } from "@/src/lib/local-store";

export type OrderCreatePayload = {
  orderNo: string;
  serviceId: string | null;
  serviceSlug: string;
  serviceName: string;
  serviceDescription: string;
  petType: Order["petType"];
  petName: string;
  breed: string;
  petAgeGroup: string;
  petSize: Order["petSize"];
  serviceMode: Order["serviceMode"];
  appointmentDateTime: Date;
  addressLine: string | null;
  contactName: string;
  contactPhone: string;
  notes: string | null;
  couponCode: string | null;
  serviceBasePrice: number;
  sizeSurcharge: number;
  modeSurcharge: number;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
};

function canUseDatabase() {
  return Boolean(process.env.DATABASE_URL);
}

export async function getServicesWithFallback(): Promise<Service[] | typeof defaultServices> {
  if (!canUseDatabase()) {
    return defaultServices;
  }

  try {
    const services = await prisma.service.findMany({
      orderBy: { basePrice: "asc" }
    });

    return services.length > 0 ? services : defaultServices;
  } catch {
    return defaultServices;
  }
}

export async function getCouponsWithFallback() {
  if (!canUseDatabase()) {
    return defaultCoupons;
  }

  try {
    const coupons = await prisma.coupon.findMany({
      where: { active: true },
      orderBy: { discountAmount: "desc" }
    });

    return coupons.length > 0 ? coupons : defaultCoupons;
  } catch {
    return defaultCoupons;
  }
}

export async function getOrderByNo(orderNo: string) {
  if (!canUseDatabase()) {
    const orders = await readLocalOrders();
    return orders.find((item) => item.orderNo === orderNo) ?? null;
  }

  try {
    return await prisma.order.findUnique({
      where: { orderNo }
    });
  } catch {
    const orders = await readLocalOrders();
    return orders.find((item) => item.orderNo === orderNo) ?? null;
  }
}

export async function canReadDatabaseTables() {
  if (!canUseDatabase()) {
    return false;
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}

export async function createOrderRecord(payload: OrderCreatePayload) {
  if (!canUseDatabase()) {
    const now = new Date();
    const orders = await readLocalOrders();
    const order: Order = {
      id: `local-${payload.orderNo}`,
      status: "PENDING_PAYMENT",
      customerPaymentClaimedAt: null,
      createdAt: now,
      updatedAt: now,
      ...payload
    };
    orders.push(order);
    await writeLocalOrders(orders);
    return order;
  }

  try {
    return await prisma.order.create({
      data: payload
    });
  } catch {
    const now = new Date();
    const orders = await readLocalOrders();
    const order: Order = {
      id: `local-${payload.orderNo}`,
      status: "PENDING_PAYMENT",
      customerPaymentClaimedAt: null,
      createdAt: now,
      updatedAt: now,
      ...payload
    };
    orders.push(order);
    await writeLocalOrders(orders);
    return order;
  }
}

export async function updateOrderPaymentMethod(orderNo: string, paymentMethod: PaymentMethod) {
  if (!canUseDatabase()) {
    const orders = await readLocalOrders();
    const target = orders.find((item) => item.orderNo === orderNo);

    if (!target) {
      return null;
    }

    target.paymentMethod = paymentMethod;
    target.updatedAt = new Date();
    await writeLocalOrders(orders);
    return target;
  }

  try {
    return await prisma.order.update({
      where: { orderNo },
      data: { paymentMethod }
    });
  } catch {
    const orders = await readLocalOrders();
    const target = orders.find((item) => item.orderNo === orderNo);

    if (!target) {
      return null;
    }

    target.paymentMethod = paymentMethod;
    target.updatedAt = new Date();
    await writeLocalOrders(orders);
    return target;
  }
}

export async function markOrderAsPaidNotice(orderNo: string) {
  if (!canUseDatabase()) {
    const orders = await readLocalOrders();
    const target = orders.find((item) => item.orderNo === orderNo);

    if (!target) {
      return null;
    }

    target.status = "AWAITING_MANUAL_CONFIRMATION";
    target.customerPaymentClaimedAt = new Date();
    target.updatedAt = new Date();
    await writeLocalOrders(orders);
    return target;
  }

  try {
    return await prisma.order.update({
      where: { orderNo },
      data: {
        status: "AWAITING_MANUAL_CONFIRMATION",
        customerPaymentClaimedAt: new Date()
      }
    });
  } catch {
    const orders = await readLocalOrders();
    const target = orders.find((item) => item.orderNo === orderNo);

    if (!target) {
      return null;
    }

    target.status = "AWAITING_MANUAL_CONFIRMATION";
    target.customerPaymentClaimedAt = new Date();
    target.updatedAt = new Date();
    await writeLocalOrders(orders);
    return target;
  }
}
