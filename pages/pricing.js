import Link from "next/link";
import Seo from "@/components/Seo";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";
import ScrollGrid from "@/components/ScrollGrid";
import ScrollLine from "@/components/ScrollLine";
import SplitWords from "@/components/SplitWords";
import { Check, Arrow } from "@/components/Icon";
import { site, pricing, maintenance } from "@/data/site";

const toNumber = (price) => Number(String(price).replace(/[^0-9.]/g, ""));
const money = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

// Deposit goes to the tier's half-price Stripe link when one exists;
// otherwise to the contact page, where Remington emails a deposit invoice.
const depositHref = (tier) =>
  tier.depositLink || `/contact?plan=${encodeURIComponent(tier.name)}&deposit=1`;

// Maintenance goes to its Stripe subscription link when one exists; otherwise
// to the contact page with the plan pre-filled.
const maintenanceHref = (plan) =>
  plan.link || `/contact?plan=${encodeURIComponent(`Maintenance — ${plan.name} (${plan.price}/${plan.per})`)}`;

function Invoice({ tier }) {
  const total = toNumber(tier.price);
  const half = total / 2;
  return (
    <div className="invoice" aria-label={`Payment schedule for ${tier.name}`}>
      <div className="invoice-head">
        <span>Business invoice</span>
        <span>50 / 50</span>
      </div>
      <div className="invoice-for">
        <b>Website design &amp; development — business services</b>
        <small>Billed to your business name · itemized Stripe invoice &amp; receipt</small>
      </div>
      <div className="invoice-row">
        <span>
          <b>Deposit · 50%</b>
          <small>Due today</small>
        </span>
        <span className="amt">{money(half)}</span>
      </div>
      <div className="invoice-row">
        <span>
          <b>Balance · 50%</b>
          <small>Due at launch, after you approve</small>
        </span>
        <span className="amt">{money(half)}</span>
      </div>
      <div className="invoice-total">
        <span>Total</span>
        <span className="amt">{money(total)}</span>
      </div>
    </div>
  );
}

// the FAQ below, as structured data search engines can read directly
const faqLd = {
  "@type": "FAQPage",
  mainEntity: pricing.faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function Pricing() {
  return (
    <>
      <Seo path="/pricing" jsonLd={faqLd} />

      <section className="page-hero center">
        <div className="container">
          <Reveal>
            <span className="eyebrow" style={{ justifyContent: "center" }}>{pricing.eyebrow}</span>
            <h1 style={{ marginInline: "auto" }}>
              Plans built to <span className="gradient-text">grow with you.</span>
            </h1>
            <p className="lead mx-auto">{pricing.sub}</p>
          </Reveal>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="container">
          {/* Please read before purchasing — what is and isn't included */}
          <Reveal>
            <details className="readme-collapse" open>
              <summary>
                <span className="nb-ic">⚠</span>
                <span className="nb-title">{pricing.hosting.title}</span>
              </summary>
              <div className="readme-body">
                <p className="nb-text">{pricing.hosting.text}</p>
                <div className="scope">
                  <div className="scope-col">
                    <h3>What I handle</h3>
                    <ul>
                      {pricing.hosting.does.map((p) => (
                        <li key={p}><Check /> {p}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="scope-col scope-col--no">
                    <h3>What I don&rsquo;t handle</h3>
                    <ul>
                      {pricing.hosting.doesnt.map((p) => (
                        <li key={p}><span className="scope-x" aria-hidden="true">✕</span> {p}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <ul className="readme-points">
                  {pricing.hosting.points.map((p) => (
                    <li key={p}><Check /> {p}</li>
                  ))}
                </ul>
                <p className="note">{pricing.hosting.closing}</p>
              </div>
            </details>
          </Reveal>

          <ScrollGrid className="pricing-grid">
            {pricing.tiers.map((tier) => (
              <div key={tier.id} className={`price-card ${tier.featured ? "featured" : ""}`}>
                {tier.badge && <span className="badge">{tier.badge}</span>}
                <span className="tier">{tier.name}</span>
                <span className="split-tag">Pay 50% now · 50% at launch</span>
                <div className="amount">
                  <span className="val">{money(toNumber(tier.price) / 2)}</span>
                  <span className="per">today</span>
                </div>
                <p className="split-later">
                  + {money(toNumber(tier.price) / 2)} at launch
                  <span className="split-total">{tier.price} total</span>
                </p>
                <p className="desc">{tier.tagline}</p>

                <Invoice tier={tier} />

                <a href={depositHref(tier)} className={`btn ${tier.featured ? "btn-primary" : "btn-ghost"}`}>
                  Start with {money(toNumber(tier.price) / 2)} deposit
                </a>
                {tier.paymentLink && (
                  <a href={tier.paymentLink} className="pay-full">
                    Prefer to pay in full? Pay {tier.price} now →
                  </a>
                )}
                <p className="buy-note">{pricing.hosting.reminder}</p>

                <ul>
                  {tier.features.map((f) => (
                    <li key={f.label} className={f.on ? "" : "off"}>
                      <Check /> {f.label}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </ScrollGrid>

          {/* ---------------- 50 / 50 TERMS ---------------- */}
          <Reveal className="terms">
            <div className="terms-copy">
              <span className="eyebrow">{pricing.terms.eyebrow}</span>
              <h2>{pricing.terms.heading}</h2>
              <p>{pricing.terms.text}</p>
            </div>
            <ScrollLine as="ol" className="terms-steps">
              {pricing.terms.steps.map((s, i) => (
                <li key={s.label}>
                  <span className="terms-pct">50%</span>
                  <span>
                    <b>{i + 1}. {s.label} <em>{s.when}</em></b>
                    <small>{s.desc}</small>
                  </span>
                </li>
              ))}
            </ScrollLine>
          </Reveal>

          <p className="note center" style={{ marginTop: 28 }}>
            Not sure which plan fits? Remington will personally help you choose the right one for your goals —{" "}
            <Link href="/contact" style={{ color: "var(--accent-2)" }}>get a free quote</Link>.
          </p>

          {/* ---------------- MAINTENANCE (optional) ---------------- */}
          <div className="maint" id="maintenance">
            <div className="maint-copy">
              <span className="eyebrow">{maintenance.eyebrow}</span>
              <SplitWords parts={maintenance.heading} />
              <p className="lead">{maintenance.sub}</p>
              <ul className="maint-features">
                {maintenance.features.map((f) => (
                  <li key={f}><Check /> {f}</li>
                ))}
              </ul>
              <p className="note">{maintenance.finePrint}</p>
            </div>
            <ScrollGrid className="maint-plans" tilt={9} lift={48}>
              {maintenance.plans.map((plan) => (
                <div key={plan.id} className={`maint-card ${plan.featured ? "featured" : ""}`}>
                  {plan.badge && <span className="badge">{plan.badge}</span>}
                  <span className="tier">{plan.name}</span>
                  <div className="amount">
                    <span className="val">{plan.price}</span>
                    <span className="per">/ {plan.per}</span>
                  </div>
                  <p className="maint-note">{plan.note}</p>
                  <a href={maintenanceHref(plan)} className={`btn ${plan.featured ? "btn-primary" : "btn-ghost"}`}>
                    Choose {plan.name.toLowerCase()} <Arrow />
                  </a>
                </div>
              ))}
            </ScrollGrid>
          </div>

          {/* ---------------- FAQ ---------------- */}
          <div className="pricing-faq">
            <div className="section-head center" style={{ marginInline: "auto" }}>
              <SplitWords parts={["Questions, answered."]} />
            </div>
            {pricing.faqs.map((f) => (
              <details className="faq-item" key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Your website should be your best salesperson."
        text="Tell us about your business and Remington will craft a quote, no obligation."
        primary={{ label: "Get a free quote", href: "/contact" }}
        secondary={{ label: "See our work", href: "/work" }}
      />
    </>
  );
}
