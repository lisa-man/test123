import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { Order } from "@prisma/client";

const dataDir = path.join(process.cwd(), ".data");
const ordersFile = path.join(dataDir, "orders.json");

type StoredOrder = Omit<Order, "createdAt" | "updatedAt" | "appointmentDateTime" | "customerPaymentClaimedAt"> & {
  createdAt: string;
  updatedAt: string;
  appointmentDateTime: string;
  customerPaymentClaimedAt: string | null;
};

function toStoredOrder(order: Order): StoredOrder {
  return {
    ...order,
    appointmentDateTime: order.appointmentDateTime.toISOString(),
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    customerPaymentClaimedAt: order.customerPaymentClaimedAt?.toISOString() ?? null
  };
}

function fromStoredOrder(order: StoredOrder): Order {
  return {
    ...order,
    appointmentDateTime: new Date(order.appointmentDateTime),
    createdAt: new Date(order.createdAt),
    updatedAt: new Date(order.updatedAt),
    customerPaymentClaimedAt: order.customerPaymentClaimedAt ? new Date(order.customerPaymentClaimedAt) : null
  };
}

async function ensureDataDir() {
  await mkdir(dataDir, { recursive: true });
}

export async function readLocalOrders() {
  await ensureDataDir();

  try {
    const content = await readFile(ordersFile, "utf8");
    const parsed = JSON.parse(content) as StoredOrder[];
    return parsed.map(fromStoredOrder);
  } catch {
    return [] as Order[];
  }
}

export async function writeLocalOrders(orders: Order[]) {
  await ensureDataDir();
  await writeFile(ordersFile, JSON.stringify(orders.map(toStoredOrder), null, 2), "utf8");
}
