import { z } from "zod";

import { paymentMethods, petSizes, petTypes, serviceModes } from "@/src/lib/domain";

export const paymentMethodSchema = z.enum(paymentMethods);

export const orderInputSchema = z
  .object({
    serviceSlug: z.string().min(1, "请选择服务项目"),
    petType: z.enum(petTypes),
    petName: z.string().trim().min(1, "请填写宠物名字").max(20, "宠物名字不超过 20 个字符"),
    breed: z.string().trim().min(1, "请填写宠物品种").max(30, "品种不超过 30 个字符"),
    petAgeGroup: z.string().trim().min(1, "请填写宠物年龄段").max(20, "年龄段不超过 20 个字符"),
    petSize: z.enum(petSizes),
    serviceMode: z.enum(serviceModes),
    appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "预约日期格式错误"),
    appointmentSlot: z.string().trim().min(1, "请选择预约时间"),
    addressLine: z.string().trim().max(120, "地址不超过 120 个字符").optional().or(z.literal("")),
    contactName: z.string().trim().min(2, "请填写联系人姓名").max(20, "联系人姓名不超过 20 个字符"),
    contactPhone: z.string().trim().regex(/^1\d{10}$/, "请输入合法的手机号"),
    notes: z.string().trim().max(200, "备注不超过 200 个字符").optional().or(z.literal("")),
    couponCode: z.string().trim().max(20, "优惠券长度不合法").optional().or(z.literal("")),
    paymentMethod: paymentMethodSchema
  })
  .superRefine((data, ctx) => {
    if (data.serviceMode === "HOME" && !data.addressLine?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["addressLine"],
        message: "选择上门服务时必须填写地址"
      });
    }
  });
