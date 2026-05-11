import { expect, test } from "@playwright/test";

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
  await expect(page.getByTestId("coupon-promo-section").getByText("NEW20")).toBeVisible();

  await page.getByTestId("service-comparison-basic-clean-cta").click();
  await expect(page).toHaveURL(/#booking$/);
  await expect(page.locator("#booking")).toBeInViewport();
});

test("预约表单展示可用优惠提示", async ({ page }) => {
  await page.goto("/#booking");

  await expect(page.getByTestId("booking-coupon-hint")).toContainText("NEW20");
  await expect(page.getByTestId("booking-coupon-hint")).toContainText("BATH50");
});

test("预约下单后进入支付说明主流程", async ({ page }) => {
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
  await expect(page.getByRole("heading", { name: "订单已创建，请完成扫码支付" })).toBeVisible();
  await expect(page.getByText("支付宝扫码支付")).toBeVisible();
  await expect(page.getByAltText(/二维码/)).toBeVisible();

  await page.getByTestId("confirm-payment-notice").click();

  await expect(page.getByText("待人工确认")).toBeVisible();
});
