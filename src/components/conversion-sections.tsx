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
