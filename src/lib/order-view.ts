import type { Order } from "@prisma/client";

import {
  orderStatusLabels,
  paymentMethodLabels,
  petSizeLabels,
  petTypeLabels,
  serviceModeLabels
} from "@/src/lib/default-data";
import { formatCurrency, formatDateTime } from "@/src/lib/format";

export function toOrderSummary(order: Order) {
  return {
    orderNo: order.orderNo,
    serviceName: order.serviceName,
    serviceDescription: order.serviceDescription,
    petName: order.petName,
    petTypeLabel: petTypeLabels[order.petType],
    petSizeLabel: petSizeLabels[order.petSize],
    serviceModeLabel: serviceModeLabels[order.serviceMode],
    appointmentDateTimeLabel: formatDateTime(order.appointmentDateTime),
    contactName: order.contactName,
    contactPhone: order.contactPhone,
    addressLine: order.addressLine,
    notes: order.notes,
    totalAmountLabel: formatCurrency(order.totalAmount),
    serviceBasePriceLabel: formatCurrency(order.serviceBasePrice),
    sizeSurchargeLabel: formatCurrency(order.sizeSurcharge),
    modeSurchargeLabel: formatCurrency(order.modeSurcharge),
    discountAmountLabel: formatCurrency(order.discountAmount),
    paymentMethodLabel: paymentMethodLabels[order.paymentMethod],
    orderStatusLabel: orderStatusLabels[order.status],
    createdAtLabel: formatDateTime(order.createdAt),
    updatedAtLabel: formatDateTime(order.updatedAt),
    paymentMethod: order.paymentMethod,
    status: order.status,
    totalAmount: order.totalAmount
  };
}
