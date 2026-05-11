import Link from "next/link";

import { BookingForm } from "@/src/components/booking-form";
import { canReadDatabaseTables, getServicesWithFallback } from "@/src/lib/data";
import { defaultServices } from "@/src/lib/default-data";
import { formatCurrency } from "@/src/lib/format";

export default async function HomePage() {
  const services = (await canReadDatabaseTables()) ? await getServicesWithFallback() : defaultServices;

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

      <section className="section-block">
        <div className="section-heading">
          <span>服务目录</span>
          <h2>四类默认洗护套餐，覆盖日常清洁到精细护理</h2>
        </div>
        <div className="feature-grid">
          {services.map((service) => (
            <article className="feature-card" key={service.slug}>
              <div className="feature-topline">
                <span>{service.highlight}</span>
                <strong>{formatCurrency(service.basePrice)} 起</strong>
              </div>
              <h3>{service.name}</h3>
              <p>{service.description}</p>
              <small>预计时长：{service.durationMinutes} 分钟</small>
            </article>
          ))}
        </div>
      </section>

      <section className="section-block warm-panel">
        <div className="section-heading">
          <span>为什么选择我们</span>
          <h2>温暖、专业、可追踪的洗护体验</h2>
        </div>
        <div className="advantage-grid">
          <article>
            <h3>卫生透明</h3>
            <p>重点展示服务流程与环境标准，帮助首次下单用户快速建立信任。</p>
          </article>
          <article>
            <h3>移动端优先</h3>
            <p>预约流程压缩成线性步骤，减少无关输入，让用户三分钟内完成预约。</p>
          </article>
          <article>
            <h3>真实订单闭环</h3>
            <p>每一笔预约都真实入库，可查询、可确认，不依赖纯前端假数据。</p>
          </article>
          <article>
            <h3>二维码支付说明</h3>
            <p>第一版先支持微信 / 支付宝扫码支付说明，兼顾真实业务与上线效率。</p>
          </article>
        </div>
      </section>

      <section className="section-block" id="booking">
        <div className="section-heading">
          <span>预约下单</span>
          <h2>填写宠物信息，立即生成可追踪订单</h2>
        </div>
        <BookingForm
          services={services.map((service) => ({
            slug: service.slug,
            name: service.name,
            description: service.description,
            highlight: service.highlight,
            basePrice: service.basePrice,
            durationMinutes: service.durationMinutes
          }))}
        />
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
