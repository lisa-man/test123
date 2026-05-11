# Order Query Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a customer-facing order query page where users can find an order by order number, contact name, phone number, and pet type.

**Architecture:** Add a small order-query domain function that reuses the existing order data source, a Zod schema for query input, and a Next.js App Router page at `/orders/query` that submits to a server action. Successful queries redirect to the existing `/orders/[orderNo]` page; failed queries show one generic error without revealing which field failed.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Prisma-backed data helpers with local JSON fallback, Zod, Vitest, Playwright.

---

## File Structure

Create or modify these files:

- Modify: `src/lib/validation.ts`
  - Add `orderQueryInputSchema` for order number, contact name, phone number, and pet type.
- Modify: `src/lib/data.ts`
  - Add `findOrderForCustomerQuery(input)` that calls existing `getOrderByNo(orderNo)` and compares the other fields.
- Create: `tests/order-query.test.ts`
  - Unit tests for the matching function using a mocked `getOrderByNo` dependency through a small injectable helper.
- Create: `app/orders/query/actions.ts`
  - Server action that validates form data, calls `findOrderForCustomerQuery`, and redirects on success.
- Create: `app/orders/query/page.tsx`
  - Customer-facing order query page and form.
- Modify: `app/page.tsx`
  - Add a secondary “查询订单” entry point.
- Modify: `app/globals.css`
  - Add focused styles for the query page/form only if existing classes are not enough.
- Modify: `e2e/booking-flow.spec.ts`
  - Extend coverage to query a just-created order successfully and verify a failed query message.

Current workspace note: `d:\workspace-pm\omx` is not a git repository. Commit steps are included for workers running inside git, but should be skipped here unless git is initialized first.

---

### Task 1: Add Query Validation Schema

**Files:**
- Modify: `src/lib/validation.ts`
- Test: `tests/order-query.test.ts`

- [ ] **Step 1: Add failing validation tests**

Create `tests/order-query.test.ts` with this initial content:

```ts
import { describe, expect, it } from "vitest";

import { orderQueryInputSchema } from "@/src/lib/validation";

describe("orderQueryInputSchema", () => {
  it("accepts valid query input and trims text fields", () => {
    const result = orderQueryInputSchema.safeParse({
      orderNo: " PC202605081230001234 ",
      contactName: " 张三 ",
      contactPhone: "13800138000",
      petType: "DOG"
    });

    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }

    expect(result.data).toEqual({
      orderNo: "PC202605081230001234",
      contactName: "张三",
      contactPhone: "13800138000",
      petType: "DOG"
    });
  });

  it("rejects invalid phone numbers", () => {
    const result = orderQueryInputSchema.safeParse({
      orderNo: "PC202605081230001234",
      contactName: "张三",
      contactPhone: "12345",
      petType: "CAT"
    });

    expect(result.success).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- tests/order-query.test.ts
```

Expected: FAIL because `orderQueryInputSchema` is not exported from `src/lib/validation.ts`.

- [ ] **Step 3: Add the schema**

Modify `src/lib/validation.ts` so it contains this full content:

```ts
import { z } from "zod";

import { paymentMethods, petSizes, petTypes, serviceModes } from "@/src/lib/domain";

export const paymentMethodSchema = z.enum(paymentMethods);

export const orderQueryInputSchema = z.object({
  orderNo: z.string().trim().min(1, "请填写订单号").max(40, "订单号长度不合法"),
  contactName: z.string().trim().min(2, "请填写联系人姓名").max(20, "联系人姓名不超过 20 个字符"),
  contactPhone: z.string().trim().regex(/^1\d{10}$/, "请输入合法的手机号"),
  petType: z.enum(petTypes)
});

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
```

- [ ] **Step 4: Run validation test**

Run:

```bash
npm test -- tests/order-query.test.ts
```

Expected: PASS for both schema tests.

- [ ] **Step 5: Commit**

If inside a git repository, run:

```bash
git add src/lib/validation.ts tests/order-query.test.ts
git commit -m "Add customer order query validation"
```

Skip this step in the current non-git workspace.

---

### Task 2: Add Customer Order Matching Logic

**Files:**
- Modify: `src/lib/data.ts`
- Modify: `tests/order-query.test.ts`

- [ ] **Step 1: Add failing matching tests**

Replace `tests/order-query.test.ts` with this full content:

```ts
import type { Order } from "@prisma/client";
import { describe, expect, it } from "vitest";

import { findOrderForCustomerQueryWithLookup } from "@/src/lib/data";
import { orderQueryInputSchema } from "@/src/lib/validation";

const baseOrder: Order = {
  id: "order-1",
  orderNo: "PC202605081230001234",
  serviceId: "service-1",
  serviceSlug: "basic-clean",
  serviceName: "基础洗护",
  serviceDescription: "日常清洁护理",
  petType: "DOG",
  petName: "奶糖",
  breed: "柯基",
  petAgeGroup: "成犬",
  petSize: "SMALL",
  serviceMode: "STORE",
  appointmentDateTime: new Date("2026-05-20T09:00:00+08:00"),
  addressLine: null,
  contactName: "张三",
  contactPhone: "13800138000",
  notes: null,
  couponCode: null,
  serviceBasePrice: 88,
  sizeSurcharge: 0,
  modeSurcharge: 0,
  discountAmount: 0,
  totalAmount: 88,
  paymentMethod: "WECHAT_QR",
  status: "PENDING_PAYMENT",
  customerPaymentClaimedAt: null,
  createdAt: new Date("2026-05-08T12:30:00+08:00"),
  updatedAt: new Date("2026-05-08T12:30:00+08:00")
};

describe("orderQueryInputSchema", () => {
  it("accepts valid query input and trims text fields", () => {
    const result = orderQueryInputSchema.safeParse({
      orderNo: " PC202605081230001234 ",
      contactName: " 张三 ",
      contactPhone: "13800138000",
      petType: "DOG"
    });

    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }

    expect(result.data).toEqual({
      orderNo: "PC202605081230001234",
      contactName: "张三",
      contactPhone: "13800138000",
      petType: "DOG"
    });
  });

  it("rejects invalid phone numbers", () => {
    const result = orderQueryInputSchema.safeParse({
      orderNo: "PC202605081230001234",
      contactName: "张三",
      contactPhone: "12345",
      petType: "CAT"
    });

    expect(result.success).toBe(false);
  });
});

describe("findOrderForCustomerQueryWithLookup", () => {
  it("returns the order when all customer query fields match", async () => {
    const order = await findOrderForCustomerQueryWithLookup(
      {
        orderNo: "PC202605081230001234",
        contactName: "张三",
        contactPhone: "13800138000",
        petType: "DOG"
      },
      async () => baseOrder
    );

    expect(order?.orderNo).toBe("PC202605081230001234");
  });

  it("returns null when any customer query field does not match", async () => {
    const order = await findOrderForCustomerQueryWithLookup(
      {
        orderNo: "PC202605081230001234",
        contactName: "张三",
        contactPhone: "13900139000",
        petType: "DOG"
      },
      async () => baseOrder
    );

    expect(order).toBeNull();
  });

  it("returns null when the order number does not exist", async () => {
    const order = await findOrderForCustomerQueryWithLookup(
      {
        orderNo: "PC202605081230009999",
        contactName: "张三",
        contactPhone: "13800138000",
        petType: "DOG"
      },
      async () => null
    );

    expect(order).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm test -- tests/order-query.test.ts
```

Expected: FAIL because `findOrderForCustomerQueryWithLookup` is not exported from `src/lib/data.ts`.

- [ ] **Step 3: Add matching logic**

Modify `src/lib/data.ts`.

Add this import below the existing imports:

```ts
import type { z } from "zod";
import type { orderQueryInputSchema } from "@/src/lib/validation";
```

Then add this type and functions immediately after `export type OrderCreatePayload = { ... };`:

```ts
export type OrderQueryInput = z.infer<typeof orderQueryInputSchema>;

type OrderLookup = (orderNo: string) => Promise<Order | null>;

export async function findOrderForCustomerQueryWithLookup(input: OrderQueryInput, lookup: OrderLookup) {
  const order = await lookup(input.orderNo);

  if (!order) {
    return null;
  }

  if (
    order.contactName !== input.contactName ||
    order.contactPhone !== input.contactPhone ||
    order.petType !== input.petType
  ) {
    return null;
  }

  return order;
}

export async function findOrderForCustomerQuery(input: OrderQueryInput) {
  return findOrderForCustomerQueryWithLookup(input, getOrderByNo);
}
```

Ensure `src/lib/data.ts` begins with these imports:

```ts
import type { Order, PaymentMethod, Service } from "@prisma/client";
import type { z } from "zod";

import { prisma } from "@/src/lib/prisma";
import { defaultCoupons, defaultServices } from "@/src/lib/default-data";
import { readLocalOrders, writeLocalOrders } from "@/src/lib/local-store";
import type { orderQueryInputSchema } from "@/src/lib/validation";
```

- [ ] **Step 4: Run matching tests**

Run:

```bash
npm test -- tests/order-query.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

If inside a git repository, run:

```bash
git add src/lib/data.ts tests/order-query.test.ts
git commit -m "Add customer order lookup matching"
```

Skip this step in the current non-git workspace.

---

### Task 3: Add Server Action for Query Submission

**Files:**
- Create: `app/orders/query/actions.ts`

- [ ] **Step 1: Create the server action**

Create `app/orders/query/actions.ts` with this content:

```ts
"use server";

import { redirect } from "next/navigation";

import { findOrderForCustomerQuery } from "@/src/lib/data";
import { orderQueryInputSchema } from "@/src/lib/validation";

export type OrderQueryState = {
  error: string;
};

const emptyState: OrderQueryState = {
  error: ""
};

export async function queryOrderAction(
  _currentState: OrderQueryState = emptyState,
  formData: FormData
): Promise<OrderQueryState> {
  const parsed = orderQueryInputSchema.safeParse({
    orderNo: formData.get("orderNo"),
    contactName: formData.get("contactName"),
    contactPhone: formData.get("contactPhone"),
    petType: formData.get("petType")
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "查询信息不完整，请检查后重试。"
    };
  }

  const order = await findOrderForCustomerQuery(parsed.data);

  if (!order) {
    return {
      error: "未找到匹配订单，请检查订单号、姓名、手机号和宠物类型。"
    };
  }

  redirect(`/orders/${order.orderNo}`);
}
```

- [ ] **Step 2: Run typecheck**

Run:

```bash
npm run typecheck
```

Expected: PASS. If it fails because React/Next server action types differ, keep the same behavior and adjust only the action signature to satisfy TypeScript.

- [ ] **Step 3: Commit**

If inside a git repository, run:

```bash
git add app/orders/query/actions.ts
git commit -m "Add order query server action"
```

Skip this step in the current non-git workspace.

---

### Task 4: Add Query Page UI

**Files:**
- Create: `app/orders/query/page.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Create query page client form**

Create `app/orders/query/page.tsx` with this content:

```tsx
"use client";

import Link from "next/link";
import { useActionState } from "react";

import { queryOrderAction, type OrderQueryState } from "@/app/orders/query/actions";
import { petTypeLabels } from "@/src/lib/default-data";

const initialState: OrderQueryState = {
  error: ""
};

export default function OrderQueryPage() {
  const [state, formAction, isPending] = useActionState(queryOrderAction, initialState);

  return (
    <main className="detail-shell">
      <section className="detail-card query-card">
        <span className="hero-kicker">订单查询</span>
        <h1>查询我的订单</h1>
        <p>输入下单时填写的信息，我们会帮你找回订单详情和当前支付状态。</p>

        <form className="query-form" action={formAction}>
          <label>
            订单号
            <input name="orderNo" placeholder="例如：PC202605081230001234" required />
          </label>
          <div className="field-row">
            <label>
              联系人姓名
              <input name="contactName" placeholder="下单时填写的姓名" required />
            </label>
            <label>
              手机号
              <input inputMode="tel" name="contactPhone" placeholder="11 位手机号" required />
            </label>
          </div>
          <label>
            宠物类型
            <select name="petType" defaultValue="DOG">
              <option value="DOG">{petTypeLabels.DOG}</option>
              <option value="CAT">{petTypeLabels.CAT}</option>
            </select>
          </label>

          {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}

          <div className="detail-actions">
            <button className="submit-button" data-testid="submit-order-query" disabled={isPending} type="submit">
              {isPending ? "正在查询..." : "查询订单"}
            </button>
            <Link className="secondary-link" href="/">
              返回首页
            </Link>
          </div>
        </form>
      </section>
    </main>
  );
}
```

- [ ] **Step 2: Add query page styles**

Modify `app/globals.css` by inserting this block after the `.form-error` rule:

```css
.query-card {
  max-width: 760px;
  margin-inline: auto;
}

.query-form {
  display: grid;
  gap: 4px;
  margin-top: 22px;
}
```

- [ ] **Step 3: Run typecheck**

Run:

```bash
npm run typecheck
```

Expected: PASS.

- [ ] **Step 4: Commit**

If inside a git repository, run:

```bash
git add app/orders/query/page.tsx app/globals.css
git commit -m "Add order query page"
```

Skip this step in the current non-git workspace.

---

### Task 5: Add Homepage Entry Point

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Add query link in the hero actions**

Modify `app/page.tsx` hero actions block from:

```tsx
<div className="hero-actions">
  <a className="primary-link" href="#booking">
    立即预约洗护
  </a>
  <Link className="secondary-link" href="#booking">
    了解预约流程
  </Link>
</div>
```

to:

```tsx
<div className="hero-actions">
  <a className="primary-link" href="#booking">
    立即预约洗护
  </a>
  <Link className="secondary-link" href="/orders/query">
    查询订单
  </Link>
  <Link className="secondary-link" href="#booking">
    了解预约流程
  </Link>
</div>
```

- [ ] **Step 2: Add query link in the footer**

Modify `app/page.tsx` footer from:

```tsx
<footer className="site-footer">
  <div>
    <strong>汪喵净舍</strong>
    <p>营业时间：09:00 - 21:00</p>
  </div>
  <div>
    <p>支持到店与上门洗护</p>
    <p>电话：400-800-2026</p>
  </div>
  <Link href="#booking">去预约洗护</Link>
</footer>
```

to:

```tsx
<footer className="site-footer">
  <div>
    <strong>汪喵净舍</strong>
    <p>营业时间：09:00 - 21:00</p>
  </div>
  <div>
    <p>支持到店与上门洗护</p>
    <p>电话：400-800-2026</p>
  </div>
  <div className="footer-links">
    <Link href="/orders/query">查询订单</Link>
    <Link href="#booking">去预约洗护</Link>
  </div>
</footer>
```

- [ ] **Step 3: Add footer link styles**

Modify `app/globals.css` by inserting this block after the `.site-footer` rule:

```css
.footer-links {
  display: grid;
  gap: 8px;
  text-align: right;
}
```

- [ ] **Step 4: Run typecheck**

Run:

```bash
npm run typecheck
```

Expected: PASS.

- [ ] **Step 5: Commit**

If inside a git repository, run:

```bash
git add app/page.tsx app/globals.css
git commit -m "Add homepage order query entry"
```

Skip this step in the current non-git workspace.

---

### Task 6: Add E2E Coverage

**Files:**
- Modify: `e2e/booking-flow.spec.ts`

- [ ] **Step 1: Replace E2E spec with query coverage**

Replace `e2e/booking-flow.spec.ts` with this full content:

```ts
import { expect, test } from "@playwright/test";

test("预约下单后可以通过四项信息查询订单", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "填写宠物信息，立即生成可追踪订单" })).toBeVisible();

  await page.getByTestId("service-option-basic-clean").check();
  await page.getByLabel("宠物名字").fill("奶糖");
  await page.getByLabel("品种").fill("柯基");
  await page.getByLabel("年龄段").fill("成犬");

  await page.getByTestId("service-mode-home").click();
  await page.getByLabel("预约日期").fill("2026-05-20");
  await page.getByLabel("时间段").selectOption("13:00-15:00");
  await page.getByLabel("上门地址").fill("上海市浦东新区汪喵路 88 号");

  await page.getByLabel("联系人").fill("张三");
  await page.getByLabel("手机号").fill("13800138000");
  await page.getByLabel("备注").fill("怕吹风，动作轻一点");
  await page.getByLabel("优惠券").fill("NEW20");
  await page.getByTestId("payment-method-alipay-qr").click();

  await expect(page.getByTestId("booking-total-amount")).toContainText("￥108");

  await page.getByTestId("submit-booking-order").click();

  await expect(page).toHaveURL(/\/orders\/PC/);
  const orderUrl = page.url();
  const orderNo = orderUrl.split("/orders/")[1];

  await expect(page.getByRole("heading", { name: "订单已创建，请完成扫码支付" })).toBeVisible();
  await expect(page.getByText("支付宝扫码支付")).toBeVisible();
  await expect(page.getByAltText(/二维码/)).toBeVisible();

  await page.getByTestId("confirm-payment-notice").click();

  await expect(page.getByText("待人工确认")).toBeVisible();

  await page.goto("/orders/query");
  await page.getByLabel("订单号").fill(orderNo);
  await page.getByLabel("联系人姓名").fill("张三");
  await page.getByLabel("手机号").fill("13800138000");
  await page.getByLabel("宠物类型").selectOption("DOG");
  await page.getByTestId("submit-order-query").click();

  await expect(page).toHaveURL(new RegExp(`/orders/${orderNo}$`));
  await expect(page.getByText(`订单编号：${orderNo}`)).toBeVisible();

  await page.goto("/orders/query");
  await page.getByLabel("订单号").fill(orderNo);
  await page.getByLabel("联系人姓名").fill("张三");
  await page.getByLabel("手机号").fill("13900139000");
  await page.getByLabel("宠物类型").selectOption("DOG");
  await page.getByTestId("submit-order-query").click();

  await expect(page.getByRole("alert")).toHaveText("未找到匹配订单，请检查订单号、姓名、手机号和宠物类型。");
  await expect(page).toHaveURL(/\/orders\/query/);
});
```

- [ ] **Step 2: Run E2E test**

Run:

```bash
npm run test:e2e -- e2e/booking-flow.spec.ts
```

Expected: PASS. If Playwright reports that browsers are missing, run `npx playwright install` only after confirming with the user because it downloads browser binaries.

- [ ] **Step 3: Commit**

If inside a git repository, run:

```bash
git add e2e/booking-flow.spec.ts
git commit -m "Cover order query flow end to end"
```

Skip this step in the current non-git workspace.

---

### Task 7: Final Verification

**Files:**
- No new files.

- [ ] **Step 1: Run unit tests**

Run:

```bash
npm test
```

Expected: PASS for `tests/pricing.test.ts` and `tests/order-query.test.ts`.

- [ ] **Step 2: Run typecheck**

Run:

```bash
npm run typecheck
```

Expected: PASS.

- [ ] **Step 3: Run production build**

Run:

```bash
npm run build
```

Expected: PASS.

- [ ] **Step 4: Run E2E smoke test**

Run:

```bash
npm run test:e2e -- e2e/booking-flow.spec.ts
```

Expected: PASS, or document the exact blocker if local Playwright browsers are unavailable.

- [ ] **Step 5: Manual UI smoke check**

Run:

```bash
npm run dev
```

Open the local Next.js URL shown in the terminal. Verify:

1. Homepage has “查询订单” in the hero action area.
2. `/orders/query` renders the order query form on mobile-width and desktop-width screens.
3. Wrong query data shows the generic error.
4. A known valid order redirects to the existing order detail page.

Stop the dev server after verification.

- [ ] **Step 6: Commit final verification note if needed**

If inside a git repository and any verification-driven fixes were made, run:

```bash
git add app src tests e2e
git commit -m "Verify order query workflow"
```

Skip this step if no code changed or in the current non-git workspace.

---

## Self-Review

- Spec coverage: The plan covers query entrance, `/orders/query`, four required fields, service-side full-field matching, generic failure feedback, reuse of `/orders/[orderNo]`, and test coverage.
- Placeholder scan: No `TBD`, `TODO`, incomplete implementation markers, or undefined follow-up tasks remain.
- Type consistency: Query input uses `orderNo`, `contactName`, `contactPhone`, and `petType` consistently across validation, data lookup, server action, page form, and E2E tests.
