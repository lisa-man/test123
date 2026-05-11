import type { PaymentMethod } from "@/src/lib/domain";
import { paymentQrMap } from "@/src/lib/default-data";

export function generateOrderNo() {
  const now = new Date();
  const compact = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
  const random = Math.random().toString().slice(2, 6);
  return `PC${compact}${random}`;
}

export function toAppointmentDateTime(dateText: string, slot: string) {
  const slotStart = slot.split("-")[0]?.trim() ?? "09:00";
  return new Date(`${dateText}T${slotStart}:00+08:00`);
}

export function getQrByPaymentMethod(paymentMethod: PaymentMethod) {
  return paymentQrMap[paymentMethod];
}
