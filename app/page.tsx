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
