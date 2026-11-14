import { useEffect, useRef } from "react";
import { subscribe, docTop, prefersReducedMotion } from "@/lib/scroll";

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/**
 * A full-bleed band that starts as a rounded window and opens out to the
 * edges of the screen as it scrolls up — like a shutter opening on the photo
 * or video inside. Only the clip changes; nothing inside moves or resizes.
 */
export default function ClipOpen({ as: Tag = "div", children, className = "", top: insetTop = 9, side = 5, radius = 28, ...rest }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let top = 0, h = 0, last = "";
    return subscribe({
      measure: () => { top = docTop(el); h = el.offsetHeight; last = ""; },
      update: (y, vh) => {
        if (y + vh < top || y > top + h) return; // off screen
        // closed as it enters; fully open once its top is 30% from the top of the screen
        const p = Math.max(0, Math.min(1, (y + vh - top) / (vh * 0.7)));
        const k = 1 - ease(p);
        const r = (radius * k).toFixed(1);
        const v = k <= 0.001 ? "none"
          : `inset(${(insetTop * k).toFixed(2)}% ${(side * k).toFixed(2)}% 0 ${(side * k).toFixed(2)}% round ${r}px ${r}px 0 0)`;
        if (v === last) return;
        last = v;
        el.style.clipPath = v;
      },
    });
  }, [insetTop, side, radius]);

  return <Tag ref={ref} className={className} {...rest}>{children}</Tag>;
}
