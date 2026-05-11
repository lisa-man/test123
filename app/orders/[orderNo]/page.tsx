import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getOrderByNo } from "@/src/lib/data";
import { paymentQrMap } from "@/src/lib/default-data";
import { toOrderSummary } from "@/src/lib/order-view";

export default async function OrderDetailPage({
  params
}: {
  params: Promise<{ orderNo: string }>;
}) {
  const { orderNo } = await params;
  const order = await getOrderByNo(orderNo);

  if (!order) {
    notFound();
  }

  const summary = toOrderSummary(order);

  return (
    <main className="detail-shell">
      <section className="detail-card">
        <span className="hero-kicker">下单成功</span>
        <h1>订单已创建，请完成扫码支付</h1>
        <p>订单编号：{summary.orderNo}</p>
        <div className="status-chip">{summary.orderStatusLabel}</div>
        <div className="detail-grid">
          <div>
            <h2>订单摘要</h2>
            <dl className="detail-list">
              <div><dt>服务项目</dt><dd>{summary.serviceName}</dd></div>
              <div><dt>预约时间</dt><dd>{summary.appointmentDateTimeLabel}</dd></div>
              <div><dt>服务方式</dt><dd>{summary.serviceModeLabel}</dd></div>
              <div><dt>联系人</dt><dd>{summary.contactName} / {summary.contactPhone}</dd></div>
              <div><dt>应付金额</dt><dd>{summary.totalAmountLabel}</dd></div>
              <div><dt>支付方式</dt><dd>{summary.paymentMethodLabel}</dd></div>
            </dl>
          </div>
          <div className="qr-panel">
            <h2>扫码支付说明</h2>
            <Image
              alt={`${summary.paymentMethodLabel}二维码`}
              className="qr-image"
              height={240}
              src={paymentQrMap[summary.paymentMethod]}
              width={240}
            />
            <p>第一版支付不自动回调。扫码后请点击“我已支付”，订单会进入人工确认流程。</p>
            <form action={`/api/orders/${summary.orderNo}/payment-notice`} method="post">
              <button className="submit-button compact" data-testid="confirm-payment-notice" type="submit">
                我已扫码支付
              </button>
            </form>
          </div>
        </div>
        <div className="detail-actions">
          <Link className="secondary-link" href="/">
            返回首页
          </Link>
          <Link className="primary-link" href="#top">
            返回支付说明
          </Link>
        </div>
      </section>
    </main>
  );
}
