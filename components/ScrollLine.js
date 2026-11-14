import { useEffect, useRef } from "react";
import { subscribe, docTop, prefersReducedMotion } from "@/lib/scroll";

/**
 * A list of steps with a line that draws itself down the side as you scroll.
 * Each step switches on (`.is-on`) when the line reaches it and off again if
 * you scroll back up. The line is a scaleY transform; steps only change class
 * at the moment they cross the line.
 */
export default function ScrollLine({ as: Tag = "ul", className = "", children, ...rest }) {
  const wrapRef = useRef(null);
  const fillRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current, fill = fillRef.current, list = listRef.current;
    if (!wrap || !fill || !list) return;
    const kids = [...list.children];
    if (prefersReducedMotion()) {
      fill.style.transform = "scaleY(1)";
      kids.forEach((k) => k.classList.add("is-on"));
      return;
    }
    let top = 0, h = 1, marks = [], lit = -1, lastP = -1;
    return subscribe({
      measure: () => {
        top = docTop(wrap);
        h = wrap.offsetHeight || 1;
        // where each step sits along the line (the middle of its first line), 0..1
        marks = kids.map((k) => (k.offsetTop + Math.min(k.offsetHeight / 2, 16)) / h);
        lit = -1; lastP = -1;
      },
      update: (y, vh) => {
        // the line's tip tracks a point 62% down the viewport
        const p = Math.max(0, Math.min(1, (y + vh * 0.62 - top) / h));
        if (p === lastP) return;
        lastP = p;
        fill.style.transform = `scaleY(${p.toFixed(4)})`;
        let n = 0;
        while (n < marks.length && marks[n] <= p) n++;
        if (n === lit) return;
        kids.forEach((k, i) => k.classList.toggle("is-on", i < n));
        lit = n;
      },
    });
  }, []);

  return (
    <div className={`scroll-line ${className}`} ref={wrapRef}>
      <span className="sl-rail" aria-hidden="true"><i ref={fillRef} /></span>
      <Tag className="sl-list" ref={listRef} {...rest}>{children}</Tag>
    </div>
  );
}
