import { useEffect, useRef } from "react";
import Link from "next/link";
import SplitWords from "@/components/SplitWords";
import LoopVideo from "@/components/LoopVideo";
import Crystal3D from "@/components/Crystal3D";
import Magnetic from "@/components/Magnetic";
import Counter from "@/components/Counter";
import Reveal from "@/components/Reveal";
import { Arrow } from "@/components/Icon";
import { featuredCase as fc } from "@/data/site";
import { subscribe, layoutPos, prefersReducedMotion } from "@/lib/scroll";

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (t) => 1 - Math.pow(1 - t, 3);

/**
 * The flagship case study (Sacred Vortex). A dusk-coloured band with the real
 * site playing in a browser window, its phone layout scrolling beside it, and
 * the site's own 3D quartz crystal floating in front, which you can drag to spin.
 * Scrolling in levels the tilted devices and drifts them apart a little.
 * `full` adds the four "how it works" pillars (used on the Work page).
 */
export default function FeaturedCase({ full = false, headingLevel = "h2" }) {
  const stageRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || prefersReducedMotion()) return;
    const browser = stage.querySelector(".fc-browser");
    const phone = stage.querySelector(".fc-phone");
    const crystal = stage.querySelector(".fc-crystal");
    let top = 0, h = 0, last = "";
    return subscribe({
      measure: () => { top = layoutPos(stage).top; h = stage.offsetHeight; last = ""; },
      update: (y, vh) => {
        if (y + vh < top - 200 || y > top + h + 200) return;
        // 0 as the stage enters from the bottom → 1 once it's well into view
        const p = ease(clamp01((y + vh - top) / (vh * 0.75)));
        // keeps moving gently while it travels up the screen
        const drift = clamp01((y + vh - top) / (vh + h)) - 0.5;
        const key = p.toFixed(3) + drift.toFixed(3);
        if (key === last) return;
        last = key;
        browser.style.transform = `perspective(1600px) rotateX(${(1 - p) * 16}deg) rotateY(${(1 - p) * -14}deg) translate3d(0, ${((1 - p) * 70 + drift * -30).toFixed(1)}px, 0)`;
        phone.style.transform = `perspective(1400px) rotateY(${(1 - p) * -22}deg) translate3d(${((1 - p) * 60).toFixed(1)}px, ${((1 - p) * 140 + drift * -90).toFixed(1)}px, 0)`;
        crystal.style.transform = `translate3d(0, ${((1 - p) * 120 + drift * 70).toFixed(1)}px, 0) scale(${(0.8 + p * 0.2).toFixed(3)})`;
        stage.style.setProperty("--fc-in", p.toFixed(3));
      },
    });
  }, []);

  return (
    <section className="fc theme-dark" id={fc.id} aria-label={`Featured project: ${fc.client}`}>
      <div className="fc-sky" aria-hidden="true" />
      <div className="container fc-grid">
        <Reveal className="fc-copy">
          <span className="eyebrow">Featured project · {fc.place}</span>
          <SplitWords as={headingLevel} className="fc-title" parts={["Sacred Vortex", { accent: "Holistic Therapies." }]} />
          <p className="lead">{fc.lead}</p>
          <ul className="fc-list">
            {fc.highlights.map((t) => <li key={t}>{t}</li>)}
          </ul>
          <div className="fc-stats">
            {fc.stats.map((s) => (
              <div key={s.label}><div className="n"><Counter value={s.num} /></div><div className="l">{s.label}</div></div>
            ))}
          </div>
          <div className="row fc-ctas">
            <Magnetic><a href={fc.url} target="_blank" rel="noreferrer" className="btn btn-primary">Visit the live site <span aria-hidden>↗</span></a></Magnetic>
            {!full && <Link href={`/work#${fc.id}`} className="btn btn-ghost">See the full case study <Arrow /></Link>}
          </div>
        </Reveal>

        <div className="fc-stage" ref={stageRef}>
          <div className="fc-browser">
            <div className="fc-bar" aria-hidden="true"><i /><i /><i /><span>🔒 {fc.domain}</span></div>
            <div className="fc-screen">
              <LoopVideo src={fc.reel} poster={fc.poster} alt={`${fc.client} website: the Sedona hero, the EESystem room, booking and the owner page`} />
            </div>
          </div>
          <div className="fc-phone" aria-hidden="true">
            <div className="fc-phone-screen"><img src={fc.mobile} alt="" loading="lazy" draggable={false} /></div>
          </div>
          <Crystal3D className="fc-crystal" label="The site's real 3D quartz crystal. Drag it to spin." />
          <span className="fc-hint" aria-hidden="true">↔ Drag the crystal, it's real 3D</span>
        </div>
      </div>

      {full && (
        <div className="container">
          <div className="fc-pillars">
            {fc.pillars.map((p, i) => (
              <Reveal className="fc-pillar" key={p.title} delay={i * 70}>
                <span className="fc-num">0{i + 1}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
