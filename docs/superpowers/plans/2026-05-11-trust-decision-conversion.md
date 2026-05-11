# 下单前信任与决策增强 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把首页增强为更有转化力的下单决策页，让用户在进入预约表单前理解套餐差异、看到场景推荐、建立服务信任并感知优惠。

**Architecture:** 新增静态营销内容模块，新增首页转化展示组件，并在现有首页中按 spec 顺序编排。订单创建、价格计算、支付说明和 Prisma 数据模型保持不变，新增内容只通过锚点把用户引导到现有预约表单。

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript strict mode, Vitest, Playwright, CSS in `app/globals.css`.

---

## File Structure

- Create: `src/lib/marketing-content.ts`
  - Owns typed static conversion content: service decision guides, scenario recommendations, experience examples, trust promises, coupon promos.
  - Exports `getServiceDecisionGuide(serviceSlug)` for safe lookup from UI components.
- Create: `tests/marketing-content.test.ts`
  - Verifies every default service has decision guide content.
  - Verifies conversion sections have enough data and coupon promos mirror active default coupons.
- Create: `src/components/conversion-sections.tsx`
  - Owns all new homepage conversion sections.
  - Contains pure server-compatible React components; no client state and no API calls.
- Modify: `app/page.tsx`
  - Replaces the existing basic service directory section with `ServiceComparison`.
  - Inserts scenario recommendations, experience examples, trust promises, and coupon promo before the booking section.
  - Keeps the existing booking form and footer flow.
- Modify: `src/components/booking-form.tsx`
  - Adds visible active coupon-code hint near the existing coupon input.
  - Does not auto-fill coupons and does not change submission payload.
- Modify: `app/globals.css`
  - Adds layout and card styling for new conversion sections and coupon hint.
  - Extends existing responsive grid rules.
- Modify: `e2e/booking-flow.spec.ts`
  - Adds tests for new conversion content and coupon hint.
  - Keeps existing booking-flow regression coverage.

## Preflight

- [ ] **Step 1: Ensure dependencies and Prisma client are available**

Run this from the worktree root:

```bash
DATABASE_URL="file:./dev.db" npm install
```

Expected: install completes and `prisma generate` succeeds. If packages are already installed, npm may report everything is up to date.

- [ ] **Step 2: Run existing fast checks before editing**

```bash
npm run typecheck
npm test
```

Expected: both commands pass before implementation starts. If either fails, capture the failure before editing so regressions can be separated from baseline issues.

---

### Task 1: Add typed marketing content

**Files:**
- Create: `tests/marketing-content.test.ts`
- Create: `src/lib/marketing-content.ts`

- [ ] **Step 1: Write the failing tests**

Create `tests/marketing-content.test.ts` with this content:

```ts
import { describe, expect, it } from "vitest";

import { defaultCoupons, defaultServices } from "@/src/lib/default-data";
import {
  couponPromos,
  experienceExamples,
  getServiceDecisionGuide,
  scenarioRecommendations,
  serviceDecisionGuides,
  trustPromises
} from "@/src/lib/marketing-content";

describe("marketing content", () => {
  it("为每个默认服务提供下单决策辅助内容", () => {
    const missingServiceSlugs = defaultServices
      .filter((service) => !getServiceDecisionGuide(service.slug))
      .map((service) => service.slug);

    expect(missingServiceSlugs).toEqual([]);
    expect(serviceDecisionGuides).toHaveLength(defaultServices.length);

    for (const service of defaultServices) {
      const guide = getServiceDecisionGuide(service.slug);

      expect(guide?.badge).toMatch(/\S/);
      expect(guide?.suitableFor.length).toBeGreaterThanOrEqual(3);
      expect(guide?.includes.length).toBeGreaterThanOrEqual(3);
      expect(guide?.decisionHint).toMatch(/\S/);
    }
  });

  it("提供首页转化模块需要的静态内容", () => {
    expect(scenarioRecommendations).toHaveLength(4);
    expect(experienceExamples).toHaveLength(3);
    expect(trustPromises).toHaveLength(4);
    expect(couponPromos.map((coupon) => coupon.code)).toEqual(
      defaultCoupons.filter((coupon) => coupon.active).map((coupon) => coupon.code)
    );
  });
});
```

- [ ] **Step 2: Run the new test to verify it fails**

```bash
npm test -- tests/marketing-content.test.ts
```

Expected: FAIL with an import error for `@/src/lib/marketing-content` because the module does not exist yet.

- [ ] **Step 3: Add the marketing content module**

Create `src/lib/marketing-content.ts` with this content:

```ts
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

export const couponPromos: CouponPromo[] = defaultCoupons
  .filter((coupon) => coupon.active)
  .map((coupon) => ({
    code: coupon.code,
    name: coupon.name,
    description: coupon.description,
    displayValue: `立减 ${coupon.discountAmount} 元`
  }));

export function getServiceDecisionGuide(serviceSlug: string) {
  return serviceDecisionGuides.find((guide) => guide.serviceSlug === serviceSlug) ?? null;
}
```

- [ ] **Step 4: Run the focused test to verify it passes**

```bash
npm test -- tests/marketing-content.test.ts
```

Expected: PASS for both marketing-content tests.

- [ ] **Step 5: Commit this task if commits are authorized**

```bash
git add src/lib/marketing-content.ts tests/marketing-content.test.ts
git commit -m "$(cat <<'EOF'
Expose conversion content as typed static data

Constraint: First conversion pass must not add database migrations or admin surfaces.
Rejected: Store marketing copy in Prisma | Static content keeps the feature narrow and reversible.
Confidence: high
Scope-risk: narrow
Tested: npm test -- tests/marketing-content.test.ts
Not-tested: Browser rendering is covered by later tasks.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

Expected: a new commit containing only `src/lib/marketing-content.ts` and `tests/marketing-content.test.ts`.

---

### Task 2: Render homepage conversion sections

**Files:**
- Modify: `e2e/booking-flow.spec.ts`
- Create: `src/components/conversion-sections.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Add the failing E2E test for new homepage sections**

Add this test above the existing booking-flow test in `e2e/booking-flow.spec.ts`:

```ts
test("首页展示下单前决策与信任内容", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByTestId("service-comparison-section")).toBeVisible();
  await expect(page.getByRole("heading", { name: "服务套餐怎么选？" })).toBeVisible();
  await expect(page.getByText("新客首选")).toBeVisible();

  await expect(page.getByTestId("scenario-recommendations-section")).toBeVisible();
  await expect(page.getByText("最近掉毛明显")).toBeVisible();
  await expect(page.getByText("推荐：深度清洁")).toBeVisible();

  await expect(page.getByTestId("experience-examples-section")).toBeVisible();
  await expect(page.getByRole("heading", { name: "服务体验示例" })).toBeVisible();

  await expect(page.getByTestId("trust-promises-section")).toBeVisible();
  await expect(page.getByText("价格下单前确认")).toBeVisible();

  await expect(page.getByTestId("coupon-promo-section")).toBeVisible();
  await expect(page.getByText("NEW20")).toBeVisible();

  await page.getByTestId("service-comparison-basic-clean-cta").click();
  await expect(page.locator("#booking")).toBeInViewport();
});
```

- [ ] **Step 2: Run the E2E test to verify it fails**

```bash
npm run test:e2e -- e2e/booking-flow.spec.ts --grep "首页展示下单前决策与信任内容"
```

Expected: FAIL because `service-comparison-section` and the other new sections are not rendered yet.

- [ ] **Step 3: Create the conversion sections component**

Create `src/components/conversion-sections.tsx` with this content:

```tsx
import type { ServiceSeed } from "@/src/lib/domain";
import { formatCurrency } from "@/src/lib/format";
import {
  couponPromos,
  experienceExamples,
  getServiceDecisionGuide,
  scenarioRecommendations,
  trustPromises
} from "@/src/lib/marketing-content";

type ServiceComparisonProps = {
  services: ServiceSeed[];
};

export function ServiceComparison({ services }: ServiceComparisonProps) {
  if (services.length === 0) {
    return null;
  }

  return (
    <section className="section-block" data-testid="service-comparison-section">
      <div className="section-heading">
        <span>套餐对比</span>
        <h2>服务套餐怎么选？</h2>
        <p>从日常清洁到精细护理，按宠物状态选择更省心。</p>
      </div>
      <div className="decision-grid">
        {services.map((service) => {
          const guide = getServiceDecisionGuide(service.slug);

          return (
            <article className="decision-card" key={service.slug}>
              <div className="feature-topline">
                <span>{guide?.badge ?? service.highlight}</span>
                <strong>{formatCurrency(service.basePrice)} 起</strong>
              </div>
              <h3>{service.name}</h3>
              <p>{service.description}</p>
              <small>预计时长：{service.durationMinutes} 分钟</small>
              {guide ? (
                <>
                  <div className="content-group">
                    <strong>适合</strong>
                    <div className="tag-list">
                      {guide.suitableFor.map((item) => (
                        <span className="tag-pill" key={item}>{item}</span>
                      ))}
                    </div>
                  </div>
                  <div className="content-group">
                    <strong>包含</strong>
                    <ul className="mini-list">
                      {guide.includes.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="decision-hint">{guide.decisionHint}</p>
                </>
              ) : null}
              <a className="secondary-link compact-link" data-testid={`service-comparison-${service.slug}-cta`} href="#booking">
                选择这个套餐
              </a>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function ScenarioRecommendations() {
  if (scenarioRecommendations.length === 0) {
    return null;
  }

  return (
    <section className="section-block warm-panel" data-testid="scenario-recommendations-section">
      <div className="section-heading">
        <span>按需求选择</span>
        <h2>不知道选哪个？</h2>
        <p>从宠物当前状态出发，快速找到更合适的服务。</p>
      </div>
      <div className="scenario-grid">
        {scenarioRecommendations.map((item) => (
          <article className="scenario-card" key={item.id}>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <strong>推荐：{item.recommendedServiceName}</strong>
            <a className="text-link" href="#booking">{item.ctaLabel}</a>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ExperienceExamples() {
  if (experienceExamples.length === 0) {
    return null;
  }

  return (
    <section className="section-block" data-testid="experience-examples-section">
      <div className="section-heading">
        <span>体验反馈</span>
        <h2>服务体验示例</h2>
        <p>这些是我们希望稳定交付的服务体验，帮助你在预约前了解照护重点。</p>
      </div>
      <div className="testimonial-grid">
        {experienceExamples.map((example) => (
          <article className="testimonial-card" key={example.id}>
            <div className="testimonial-profile">
              <strong>{example.petName}</strong>
              <span>{example.petProfile}</span>
            </div>
            <blockquote>“{example.quote}”</blockquote>
            <div className="tag-list">
              {example.tags.map((tag) => (
                <span className="tag-pill" key={tag}>{tag}</span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function TrustPromises() {
  if (trustPromises.length === 0) {
    return null;
  }

  return (
    <section className="section-block warm-panel" data-testid="trust-promises-section">
      <div className="section-heading">
        <span>预约前可确认</span>
        <h2>把你关心的事提前说清楚</h2>
      </div>
      <div className="promise-grid">
        {trustPromises.map((promise) => (
          <article className="promise-card" key={promise.id}>
            <h3>{promise.title}</h3>
            <p>{promise.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function CouponPromo() {
  if (couponPromos.length === 0) {
    return null;
  }

  return (
    <section className="coupon-panel" data-testid="coupon-promo-section">
      <div>
        <span className="hero-kicker">本周预约优惠</span>
        <h2>下单前输入优惠码，提交前自动抵扣</h2>
        <p>优惠金额会在预约表单的订单摘要中实时计算。</p>
      </div>
      <div className="coupon-grid">
        {couponPromos.map((coupon) => (
          <article className="coupon-card" key={coupon.code}>
            <strong>{coupon.code}</strong>
            <span>{coupon.displayValue}</span>
            <p>{coupon.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Insert the new sections into the homepage**

Replace the full content of `app/page.tsx` with this content:

```tsx
import Link from "next/link";

import { BookingForm } from "@/src/components/booking-form";
import {
  CouponPromo,
  ExperienceExamples,
  ScenarioRecommendations,
  ServiceComparison,
  TrustPromises
} from "@/src/components/conversion-sections";
import { canReadDatabaseTables, getServicesWithFallback } from "@/src/lib/data";
import { defaultServices } from "@/src/lib/default-data";

export default async function HomePage() {
  const services = (await canReadDatabaseTables()) ? await getServicesWithFallback() : defaultServices;
  const serviceCards = services.map((service) => ({
    slug: service.slug,
    name: service.name,
    description: service.description,
    highlight: service.highlight,
    basePrice: service.basePrice,
    durationMinutes: service.durationMinutes
  }));

  return (
    <main className="site-shell">
      <section className="hero-section">
        <div className="hero-copy">
          <span className="hero-kicker">汪喵净舍 · 温柔洗护</span>
          <h1>让宠物洗护从麻烦流程，变成三分钟就能完成的安心预约。</h1>
          <p>
            为猫咪和狗狗提供到店与上门洗护服务。第一时间了解服务、快速预约、真实入库、扫码支付，流程温柔清晰，适合忙碌家庭。
          </p>
          <div className="hero-actions">
            <a className="primary-link" href="#booking">
              立即预约洗护
            </a>
            <Link className="secondary-link" href="#booking">
              了解预约流程
            </Link>
          </div>
        </div>
        <div className="hero-card">
          <div className="hero-card-topline">本周热选</div>
          <h2>深度清洁 + 美毛护理</h2>
          <p>适合换季掉毛、异味明显、准备拍照或节日前造型护理的宠物家庭。</p>
          <ul>
            <li>低刺激清洁流程</li>
            <li>全程价格透明</li>
            <li>支持到店 / 上门预约</li>
          </ul>
        </div>
      </section>

      <ServiceComparison services={serviceCards} />
      <ScenarioRecommendations />
      <ExperienceExamples />
      <TrustPromises />
      <CouponPromo />

      <section className="section-block" id="booking">
        <div className="section-heading">
          <span>预约下单</span>
          <h2>填写宠物信息，立即生成可追踪订单</h2>
        </div>
        <BookingForm services={serviceCards} />
      </section>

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
    </main>
  );
}
```

- [ ] **Step 5: Add styles for the new sections**

In `app/globals.css`, add this block after the existing `.warm-panel` rule:

```css
.decision-grid,
.scenario-grid,
.testimonial-grid,
.promise-grid,
.coupon-grid {
  display: grid;
  gap: 16px;
}

.decision-grid,
.promise-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.scenario-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.testimonial-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.coupon-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.decision-card,
.scenario-card,
.testimonial-card,
.promise-card,
.coupon-card {
  display: grid;
  gap: 12px;
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.66);
}

.decision-card h3,
.scenario-card h3,
.promise-card h3 {
  margin: 0;
}

.decision-card p,
.scenario-card p,
.testimonial-card p,
.promise-card p,
.coupon-panel p,
.coupon-card p {
  margin: 0;
  color: var(--muted);
  line-height: 1.7;
}

.content-group {
  display: grid;
  gap: 8px;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-pill {
  display: inline-flex;
  width: fit-content;
  padding: 6px 10px;
  border-radius: 999px;
  color: var(--primary);
  background: rgba(226, 241, 217, 0.9);
  font-size: 13px;
  font-weight: 600;
}

.mini-list {
  display: grid;
  gap: 6px;
  margin: 0;
  padding-left: 18px;
  color: var(--muted);
}

.decision-hint {
  padding: 12px;
  border-radius: 16px;
  background: rgba(255, 216, 191, 0.28);
}

.compact-link {
  width: fit-content;
  padding: 10px 14px;
  font-size: 14px;
}

.text-link {
  width: fit-content;
  color: var(--primary);
  font-weight: 700;
  border-bottom: 1px solid rgba(36, 79, 55, 0.24);
}

.testimonial-profile {
  display: grid;
  gap: 4px;
}

.testimonial-profile span {
  color: var(--muted);
  font-size: 14px;
}

.testimonial-card blockquote {
  margin: 0;
  color: var(--ink);
  line-height: 1.7;
}

.coupon-panel {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: 20px;
  align-items: center;
  margin-top: 24px;
  padding: 28px;
  border: 1px solid rgba(244, 141, 77, 0.26);
  border-radius: 28px;
  background: linear-gradient(135deg, rgba(255, 216, 191, 0.78), rgba(255, 250, 244, 0.92));
  box-shadow: var(--shadow);
}

.coupon-panel h2 {
  margin: 14px 0 10px;
  font-size: clamp(1.5rem, 3vw, 2.2rem);
}

.coupon-card {
  background: rgba(255, 255, 255, 0.72);
}

.coupon-card strong {
  color: var(--primary-strong);
  font-size: 1.4rem;
  letter-spacing: 0.08em;
}

.coupon-card span {
  width: fit-content;
  padding: 6px 10px;
  border-radius: 999px;
  color: #fffdf6;
  background: var(--accent);
  font-weight: 700;
}
```

Then update the existing `@media (max-width: 960px)` grid selector so it includes the new grids. The updated selector should be:

```css
@media (max-width: 960px) {
  .hero-section,
  .feature-grid,
  .advantage-grid,
  .detail-grid,
  .summary-grid,
  .two-column,
  .service-grid,
  .decision-grid,
  .scenario-grid,
  .testimonial-grid,
  .promise-grid,
  .coupon-grid,
  .coupon-panel {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 6: Run focused checks for this task**

```bash
npm run typecheck
npm run test:e2e -- e2e/booking-flow.spec.ts --grep "首页展示下单前决策与信任内容"
```

Expected: typecheck passes, and the new E2E test passes.

- [ ] **Step 7: Commit this task if commits are authorized**

```bash
git add src/components/conversion-sections.tsx app/page.tsx app/globals.css e2e/booking-flow.spec.ts
git commit -m "$(cat <<'EOF'
Make the homepage answer booking objections before the form

Constraint: Conversion content must use static data and preserve the existing booking flow.
Rejected: Client-side auto-selection | It would increase state coupling without being required for the first pass.
Confidence: high
Scope-risk: moderate
Tested: npm run typecheck; npm run test:e2e -- e2e/booking-flow.spec.ts --grep "首页展示下单前决策与信任内容"
Not-tested: Full booking flow is covered by later verification.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

Expected: a new commit containing homepage conversion UI, styling, and the focused E2E test.

---

### Task 3: Show active coupon hints in the booking form

**Files:**
- Modify: `e2e/booking-flow.spec.ts`
- Modify: `src/components/booking-form.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Add the failing E2E test for coupon hint visibility**

Add this test after the homepage conversion test in `e2e/booking-flow.spec.ts`:

```ts
test("预约表单展示可用优惠提示", async ({ page }) => {
  await page.goto("/#booking");

  await expect(page.getByTestId("booking-coupon-hint")).toContainText("NEW20");
  await expect(page.getByTestId("booking-coupon-hint")).toContainText("BATH50");
});
```

- [ ] **Step 2: Run the E2E test to verify it fails**

```bash
npm run test:e2e -- e2e/booking-flow.spec.ts --grep "预约表单展示可用优惠提示"
```

Expected: FAIL because `booking-coupon-hint` is not rendered yet.

- [ ] **Step 3: Add active coupon-code hint data in the booking form**

In `src/components/booking-form.tsx`, add this constant after `const appointmentSlots = ...`:

```ts
const activeCouponCodes = defaultCoupons
  .filter((coupon) => coupon.active)
  .map((coupon) => coupon.code)
  .join(" / ");
```

- [ ] **Step 4: Render the hint below the existing coupon input**

In `src/components/booking-form.tsx`, find the `优惠券` label in Step 5 and replace that label block with this block:

```tsx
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
```

- [ ] **Step 5: Add hint styling**

In `app/globals.css`, add this block after the existing `.form-error` rule:

```css
.field-hint {
  display: block;
  margin-top: 8px;
  color: var(--muted);
  line-height: 1.6;
}
```

- [ ] **Step 6: Run focused checks for this task**

```bash
npm run typecheck
npm run test:e2e -- e2e/booking-flow.spec.ts --grep "预约表单展示可用优惠提示"
```

Expected: typecheck passes, and the coupon hint E2E test passes.

- [ ] **Step 7: Commit this task if commits are authorized**

```bash
git add src/components/booking-form.tsx app/globals.css e2e/booking-flow.spec.ts
git commit -m "$(cat <<'EOF'
Surface active discounts where customers enter coupons

Constraint: Coupon hints must not auto-fill or change the order payload.
Rejected: Copy buttons and automatic coupon application | Static visibility is enough for the first conversion pass.
Confidence: high
Scope-risk: narrow
Tested: npm run typecheck; npm run test:e2e -- e2e/booking-flow.spec.ts --grep "预约表单展示可用优惠提示"
Not-tested: Full booking flow is covered by final verification.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

Expected: a new commit containing coupon hint UI and its E2E coverage.

---

### Task 4: Run full regression verification

**Files:**
- Verify: all changed files

- [ ] **Step 1: Run TypeScript validation**

```bash
npm run typecheck
```

Expected: PASS with no TypeScript errors.

- [ ] **Step 2: Run unit tests**

```bash
npm test
```

Expected: PASS for `tests/pricing.test.ts` and `tests/marketing-content.test.ts`.

- [ ] **Step 3: Run full E2E flow**

```bash
npm run test:e2e
```

Expected: PASS for the homepage conversion tests, coupon hint test, and the existing booking/payment-notice flow.

- [ ] **Step 4: Build the app**

```bash
DATABASE_URL="file:./dev.db" npm run build
```

Expected: PASS. The build should complete without route, type, or Prisma client errors.

- [ ] **Step 5: Inspect git diff**

```bash
git status --short
git diff -- src/lib/marketing-content.ts tests/marketing-content.test.ts src/components/conversion-sections.tsx app/page.tsx src/components/booking-form.tsx app/globals.css e2e/booking-flow.spec.ts
```

Expected: only the intended files are changed, with no unrelated generated or local data files staged.

- [ ] **Step 6: Commit verification-only changes if commits are authorized and files changed during verification**

If verification changed snapshots, generated files, or test fixtures intentionally, commit only those files. If verification produced no intended changes, skip this step.

```bash
git status --short
```

Expected: either clean working tree after prior task commits, or only intentional uncommitted files if commits were not authorized.

## Final Review Checklist

- [ ] The homepage shows service comparison, scenario recommendations, experience examples, trust promises, and coupon promos.
- [ ] New CTAs point to `#booking` and do not mutate booking form state.
- [ ] Booking form still submits the same payload shape.
- [ ] No Prisma schema or migration files changed.
- [ ] No real payment API, login, member, notification, or admin-system scope was added.
- [ ] `npm run typecheck`, `npm test`, `npm run test:e2e`, and `DATABASE_URL="file:./dev.db" npm run build` passed or any environment-specific blocker is recorded with exact output.
