import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="detail-shell">
      <section className="detail-card">
        <span className="hero-kicker">页面不存在</span>
        <h1>没有找到你访问的页面</h1>
        <p>可以返回首页继续预约，或重新进入支付说明页查看订单状态提示。</p>
        <div className="detail-actions">
          <Link className="primary-link" href="/">
            返回首页
          </Link>
        </div>
      </section>
    </main>
  );
}
