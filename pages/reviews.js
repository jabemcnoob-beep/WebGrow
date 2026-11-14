import Seo from "@/components/Seo";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";
import ReviewCard from "@/components/ReviewCard";
import { site, reviews } from "@/data/site";
import ScrollGrid from "@/components/ScrollGrid";

export default function Reviews() {
  const avg = (reviews.reduce((a, r) => a + r.stars, 0) / reviews.length).toFixed(1);
  return (
    <>
      <Seo path="/reviews" />

      <section className="page-hero">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Reviews</span>
            <h1>Founders who <span className="gradient-text">grew</span> with us.</h1>
            <p className="lead">
              <span style={{ color: "var(--accent)", letterSpacing: 2 }}>{"★".repeat(5)}</span>{" "}
              {avg} average across {reviews.length}+ projects. Here's what it's like to work with {site.name}.
            </p>
          </Reveal>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="container">
          <ScrollGrid className="grid grid-3">
            {reviews.map((r) => (
              <ReviewCard key={r.name} review={r} plain />
            ))}
          </ScrollGrid>
        </div>
      </section>

      <CtaBand title="Join them." text="Let's make your business the next success story." primary={{ label: "See pricing", href: "/pricing" }} />
    </>
  );
}
