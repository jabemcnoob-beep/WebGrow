import { useEffect, useRef } from "react";
import Link from "next/link";
import Magnetic from "@/components/Magnetic";
import SplitWords from "@/components/SplitWords";
import { Arrow } from "@/components/Icon";
import { site, work, reviews } from "@/data/site";
import { subscribe, prefersReducedMotion } from "@/lib/scroll";

// Three columns of real client sites, shown as small browser windows.
// Each image is a 16:10 crop of that site (public/media/wall).
const COLS = [
  [
    { img: "pasture-1", url: "pasture-paw.com" },
    { img: "wildfire-2", url: "azwildfiremitigation.com" },
    { img: "sedona-1", url: "almostsedona.com" },
  ],
  [
    { img: "vortex-1", url: "sacredvortexholistic.com" },
    { img: "wildfire-1", url: "azwildfiremitigation.com" },
    { img: "clean-2", url: "bestcleanpros.com" },
    { img: "handy-1", url: "thehandyfiremen.com" },
  ],
  [
    { img: "vortex-2", url: "sacredvortexholistic.com" },
    { img: "clean-1", url: "bestcleanpros.com" },
    { img: "pasture-2", url: "pasture-paw.com" },
    { img: "sedona-2", url: "almostsedona.com" },
  ],
];

const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Homepage opener: the headline beside a tilted, slowly drifting wall of real
 * client sites. Nothing is staged — the work is on screen from the first
 * frame. The columns drift on their own (CSS, on the compositor); scrolling
 * levels the wall out and slides the columns against each other, and on a
 * desktop the wall leans a few degrees toward the pointer.
 */
export default function HomeHero() {
  const rootRef = useRef(null);
  const copyRef = useRef(null);
  const planeRef = useRef(null);
  const colRefs = useRef([]);

  useEffect(() => {
    const root = rootRef.current, plane = planeRef.current, copy = copyRef.current;
    if (!root || !plane || prefersReducedMotion()) return;

    let h = 1, p = 0, narrow = false, last = "";
    // pointer lean: target and eased current, each in [-1, 1]
    let tx = 0, ty = 0, mx = 0, my = 0, raf = 0;

    const render = () => {
      // resting tilt → nearly flat by the time the hero has scrolled away
      const rx = lerp(narrow ? 20 : 14, 3, p) - my * 2.2;
      const ry = lerp(narrow ? -14 : -24, -5, p) + mx * 3.2;
      const rz = lerp(narrow ? 5 : 4, 0, p);
      const v = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) translate3d(0, ${(-p * 70).toFixed(1)}px, 0)`;
      if (v === last) return;
      last = v;
      plane.style.transform = v;
      // neighbouring columns slide in opposite directions
      colRefs.current.forEach((c, i) => {
        if (c) c.style.transform = `translate3d(0, ${((i % 2 ? 1 : -1) * p * 150).toFixed(1)}px, 0)`;
      });
      if (copy && !narrow) {
        copy.style.transform = `translate3d(0, ${(-p * 60).toFixed(1)}px, 0)`;
        copy.style.opacity = Math.max(0, 1 - p * 1.5).toFixed(3);
      }
    };

    const loop = () => {
      mx += (tx - mx) * 0.07;
      my += (ty - my) * 0.07;
      render();
      raf = Math.abs(tx - mx) + Math.abs(ty - my) > 0.002 ? requestAnimationFrame(loop) : 0;
    };
    const onMove = (e) => {
      if (p > 0.9) return; // hero is off screen
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const fine = window.matchMedia?.("(pointer: fine)").matches;
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });

    const unsub = subscribe({
      measure: () => {
        h = root.offsetHeight;
        narrow = window.innerWidth <= 900;
        if (narrow && copy) { copy.style.transform = ""; copy.style.opacity = ""; }
        last = "";
      },
      update: (y) => {
        if (y > h && p >= 1) return; // scrolled past: nothing to do
        p = Math.max(0, Math.min(1, y / h));
        render();
      },
    });

    return () => {
      unsub();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <section className="hw" ref={rootRef} aria-label={`${site.name} — web design studio`}>
      <div className="container hw-inner">
        <div className="hw-copy" ref={copyRef}>
          <span className="eyebrow">Web design studio · {site.area}</span>
          <SplitWords as="h1" className="hw-title" parts={["Websites that", { accent: "grow" }, "your business."]} stagger={70} />
          <p className="lead">
            Custom, hand-coded websites for Sedona, Cottonwood and Verde Valley businesses —
            fast, found on Google, and designed to turn visitors into customers.
          </p>
          <div className="hw-ctas">
            <Magnetic><Link href="/contact" className="btn btn-primary btn-lg">Get a free quote <Arrow /></Link></Magnetic>
            <Magnetic><Link href="/work" className="btn btn-ghost btn-lg">See the work</Link></Magnetic>
          </div>
          <p className="hw-proof">
            <span className="hw-stars" aria-hidden="true">★★★★★</span>
            <span>5.0 from {reviews.length} client reviews</span>
            <span className="hw-dot" aria-hidden="true" />
            <span>{work.length} client sites live</span>
          </p>
        </div>
      </div>

      <div className="hw-wall" aria-hidden="true">
        <div className="hw-plane" ref={planeRef}>
          {COLS.map((col, i) => (
            <div className="hw-col" key={i} ref={(el) => { colRefs.current[i] = el; }} style={{ "--i": i }}>
              <div className={`hw-track ${i % 2 ? "down" : "up"}`}>
                {[...col, ...col].map((c, k) => (
                  <figure className="hw-card" key={k}>
                    <div className="hw-bar"><i /><i /><i /><span>{c.url}</span></div>
                    <img src={`/media/wall/${c.img}.webp`} alt="" width="720" height="450" draggable={false} />
                  </figure>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="hw-hint" aria-hidden="true">Scroll</div>
    </section>
  );
}
