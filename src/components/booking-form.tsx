"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  defaultCoupons,
  paymentMethodLabels,
  petSizeLabels,
  petTypeLabels,
  serviceModeLabels
} from "@/src/lib/default-data";
import type { PaymentMethod, PetSize, PetType, ServiceMode, ServiceSeed } from "@/src/lib/domain";
import { formatCurrency } from "@/src/lib/format";
import { quoteBooking } from "@/src/lib/pricing";

type QuotePreview = {
  serviceBasePrice: number;
  sizeSurcharge: number;
  modeSurcharge: number;
  discountAmount: number;
  totalAmount: number;
};

type Props = {
  services: ServiceSeed[];
};

const petTypes: PetType[] = ["DOG", "CAT"];
const petSizes: PetSize[] = ["SMALL", "MEDIUM", "LARGE"];
const serviceModes: ServiceMode[] = ["STORE", "HOME"];
const paymentMethods: PaymentMethod[] = ["WECHAT_QR", "ALIPAY_QR"];
const appointmentSlots = ["09:00-11:00", "13:00-15:00", "16:00-18:00", "19:00-21:00"];
const activeCouponCodes = defaultCoupons
  .filter((coupon) => coupon.active)
  .map((coupon) => coupon.code)
  .join(" / ");

const initialForm = {
  serviceSlug: "basic-clean",
  petType: "DOG" as PetType,
  petName: "",
  breed: "",
  petAgeGroup: "",
  petSize: "SMALL" as PetSize,
  serviceMode: "STORE" as ServiceMode,
  appointmentDate: "",
  appointmentSlot: appointmentSlots[0],
  addressLine: "",
  contactName: "",
  contactPhone: "",
  notes: "",
  couponCode: "",
  paymentMethod: "WECHAT_QR" as PaymentMethod
};

export function BookingForm({ services }: Props) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const quote = useMemo<QuotePreview>(() => {
    return quoteBooking(form, services, defaultCoupons);
  }, [form, services]);

  function updateField<Key extends keyof typeof initialForm>(key: Key, value: (typeof initialForm)[Key]) {
    setForm((current) => ({
      ...current,
      [key]: value
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error ?? "提交失败，请稍后重试。");
        return;
      }

      router.push(`/orders/${result.orderNo}`);
    });
  }

  return (
    <form className="booking-shell" onSubmit={handleSubmit}>
      <section className="booking-panel">
        <div className="section-title">
          <span className="section-badge">Step 1</span>
          <h2>选择服务</h2>
        </div>
        <div className="service-grid">
          {services.map((service) => (
            <label className={`service-card${form.serviceSlug === service.slug ? " active" : ""}`} key={service.slug}>
              <input
                checked={form.serviceSlug === service.slug}
                data-testid={`service-option-${service.slug}`}
                name="serviceSlug"
                onChange={() => updateField("serviceSlug", service.slug)}
                type="radio"
                value={service.slug}
              />
              <div className="service-topline">
                <span>{service.highlight}</span>
                <strong>{formatCurrency(service.basePrice)}</strong>
              </div>
              <h3>{service.name}</h3>
              <p>{service.description}</p>
              <small>约 {service.durationMinutes} 分钟</small>
            </label>
          ))}
        </div>
      </section>

      <section className="booking-panel two-column">
        <div>
          <div className="section-title">
            <span className="section-badge">Step 2</span>
            <h2>填写宠物信息</h2>
          </div>
          <div className="field-row">
            <label>
              宠物类型
              <select value={form.petType} onChange={(event) => updateField("petType", event.target.value as PetType)}>
                {petTypes.map((item) => (
                  <option key={item} value={item}>
                    {petTypeLabels[item]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              宠物体型
              <select value={form.petSize} onChange={(event) => updateField("petSize", event.target.value as PetSize)}>
                {petSizes.map((item) => (
                  <option key={item} value={item}>
                    {petSizeLabels[item]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="field-row">
            <label>
              宠物名字
              <input value={form.petName} onChange={(event) => updateField("petName", event.target.value)} />
            </label>
            <label>
              品种
              <input value={form.breed} onChange={(event) => updateField("breed", event.target.value)} />
            </label>
          </div>
          <label>
            年龄段
            <input
              placeholder="例如：幼年 / 成犬 / 成猫"
              value={form.petAgeGroup}
              onChange={(event) => updateField("petAgeGroup", event.target.value)}
            />
          </label>
        </div>

        <div>
          <div className="section-title">
            <span className="section-badge">Step 3</span>
            <h2>预约方式与时间</h2>
          </div>
          <div className="pill-group">
            {serviceModes.map((item) => (
              <button
                className={form.serviceMode === item ? "pill active" : "pill"}
                data-testid={`service-mode-${item.toLowerCase()}`}
                key={item}
                onClick={(event) => {
                  event.preventDefault();
                  updateField("serviceMode", item);
                }}
                type="button"
              >
                {serviceModeLabels[item]}
              </button>
            ))}
          </div>
          <div className="field-row">
            <label>
              预约日期
              <input type="date" value={form.appointmentDate} onChange={(event) => updateField("appointmentDate", event.target.value)} />
            </label>
            <label>
              时间段
              <select value={form.appointmentSlot} onChange={(event) => updateField("appointmentSlot", event.target.value)}>
                {appointmentSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {form.serviceMode === "HOME" ? (
            <label>
              上门地址
              <textarea
                placeholder="填写详细地址，便于洗护师上门"
                rows={3}
                value={form.addressLine}
                onChange={(event) => updateField("addressLine", event.target.value)}
              />
            </label>
          ) : null}
        </div>
      </section>

      <section className="booking-panel two-column">
        <div>
          <div className="section-title">
            <span className="section-badge">Step 4</span>
            <h2>联系信息</h2>
          </div>
          <div className="field-row">
            <label>
              联系人
              <input value={form.contactName} onChange={(event) => updateField("contactName", event.target.value)} />
            </label>
            <label>
              手机号
              <input value={form.contactPhone} onChange={(event) => updateField("contactPhone", event.target.value)} />
            </label>
          </div>
          <label>
            备注
            <textarea
              placeholder="例如：怕吹风、对香味敏感、偏好上午到店"
              rows={3}
              value={form.notes}
              onChange={(event) => updateField("notes", event.target.value)}
            />
          </label>
        </div>

        <div>
          <div className="section-title">
            <span className="section-badge">Step 5</span>
            <h2>支付方式与优惠</h2>
          </div>
          <label>
            优惠券
            <input
              placeholder="可输入 NEW20 / BATH50"
              value={form.couponCode}
              onChange={(event) => updateField("couponCode", event.target.value.toUpperCase())}
            />
          </label>
          {activeCouponCodes ? (
            <small className="field-hint" data-testid="booking-coupon-hint">
              可用优惠：{activeCouponCodes}，提交前自动抵扣。
            </small>
          ) : null}
          <div className="pill-group">
            {paymentMethods.map((item) => (
              <button
                className={form.paymentMethod === item ? "pill active" : "pill"}
                data-testid={`payment-method-${item.toLowerCase().replace("_", "-")}`}
                key={item}
                onClick={(event) => {
                  event.preventDefault();
                  updateField("paymentMethod", item);
                }}
                type="button"
              >
                {paymentMethodLabels[item]}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="booking-panel summary-panel">
        <div className="section-title">
          <span className="section-badge">Step 6</span>
          <h2>确认订单摘要</h2>
        </div>
        <div className="summary-grid">
          <div className="summary-list">
            <div><span>服务基础价</span><strong>{formatCurrency(quote.serviceBasePrice)}</strong></div>
            <div><span>体型附加费</span><strong>{formatCurrency(quote.sizeSurcharge)}</strong></div>
            <div><span>方式附加费</span><strong>{formatCurrency(quote.modeSurcharge)}</strong></div>
            <div><span>优惠金额</span><strong>- {formatCurrency(quote.discountAmount)}</strong></div>
            <div className="summary-total"><span>应付总额</span><strong data-testid="booking-total-amount">{formatCurrency(quote.totalAmount)}</strong></div>
          </div>
          <div className="summary-note">
            <p>提交订单后会生成订单编号，并进入微信 / 支付宝二维码支付说明页。</p>
            <p>第一版支付状态默认为“待支付”，扫码完成后可手动提交“我已支付”，进入人工确认。</p>
          </div>
        </div>
        {error ? <p className="form-error">{error}</p> : null}
        <button className="submit-button" data-testid="submit-booking-order" disabled={isPending} type="submit">
          {isPending ? "正在提交订单..." : "提交预约订单"}
        </button>
      </section>
    </form>
  );
}
