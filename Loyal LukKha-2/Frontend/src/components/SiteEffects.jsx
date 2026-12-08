import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ArrowUp } from "lucide-react";

/* Site-wide motion:
   - scroll progress bar
   - scroll-reveal for cards and sections (staggered)
   - subtle 3D tilt on cards (mouse devices only)
   - back-to-top button
   Everything is switched off automatically for people who prefer reduced motion. */

const REVEAL = [
  ".section-head", ".bento-card", ".step", ".aud-card", ".feature-card", ".shop-card",
  ".role-card", ".contact-card", ".contact-form", ".faq details", ".demo-copy", ".demo-card",
  ".app-copy", ".app-phone-wrap", ".cta-band", ".reward-card", ".filter-row", ".stat",
  ".panel", ".loyalty-hero", ".dnav-intro", ".empty", ".welcome", ".action-tile",
].join(",");

const SPOT = ".feature-card,.role-card,.shop-card,.contact-card,.panel,.bento-card,.aud-card,.step";
const RIPPLE = ".btn,.action-tile,.dnav-links button,.reward-option,.filter-chip,.role-tile,.seg button,.quick button";
const TILT = ".bento-card,.feature-card,.shop-card,.role-card,.aud-card,.reward-card,.stat,.action-tile";

export default function SiteEffects() {
  const { pathname } = useLocation();
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const glowRef = useRef(null);

  // Start every page at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Scroll-reveal
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const root = document.documentElement;
    root.classList.add("reveal-on");

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-reveal", "in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -4% 0px" }
    );

    const scan = () => {
      document.querySelectorAll(REVEAL).forEach((el) => {
        if (el.hasAttribute("data-reveal")) return;
        el.setAttribute("data-reveal", "");
        const siblings = el.parentElement ? [...el.parentElement.children].filter((c) => c.matches(REVEAL)) : [el];
        el.style.setProperty("--i", Math.min(siblings.indexOf(el), 6));
        io.observe(el);
      });
    };

    let queued = false;
    const queueScan = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        scan();
      });
    };

    scan();
    const mo = new MutationObserver(queueScan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      root.classList.remove("reveal-on");
    };
  }, []);

  // Mouse effects: 3D tilt on cards, magnetic buttons, soft cursor glow (mouse devices only)
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return undefined;

    const glow = glowRef.current;
    let current = null;
    let magnet = null;
    let raf = 0;
    let gx = 0;
    let gy = 0;

    const resetTilt = (el) => {
      el.classList.remove("tilting");
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
    };
    const resetMagnet = (el) => {
      el.style.translate = "";
    };

    const move = (e) => {
      // glow follows the pointer
      if (glow) {
        gx = e.clientX;
        gy = e.clientY;
        if (!raf) {
          raf = requestAnimationFrame(() => {
            raf = 0;
            glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
            glow.classList.add("show");
          });
        }
      }

      const target = e.target.closest ? e.target : null;
      if (!target) return;

      // tilt
      const card = target.closest(TILT);
      if (current && current !== card) resetTilt(current);
      current = card;
      if (card) {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--rx", `${(-py * 7).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${(px * 9).toFixed(2)}deg`);
        card.classList.add("tilting");
      }

      // magnetic buttons
      const btn = target.closest(".btn-lg");
      if (magnet && magnet !== btn) resetMagnet(magnet);
      magnet = btn;
      if (btn) {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        btn.style.translate = `${(dx * 0.16).toFixed(1)}px ${(dy * 0.26).toFixed(1)}px`;
      }
    };

    const out = (e) => {
      if (current && !current.contains(e.relatedTarget)) {
        resetTilt(current);
        current = null;
      }
      if (magnet && !magnet.contains(e.relatedTarget)) {
        resetMagnet(magnet);
        magnet = null;
      }
      if (!e.relatedTarget && glow) glow.classList.remove("show");
    };

    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", out);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", out);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Click ripple + cursor spotlight (mouse devices)
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return undefined;

    const onClick = (e) => {
      const el = e.target.closest ? e.target.closest(RIPPLE) : null;
      if (!el || el.disabled) return;
      const r = el.getBoundingClientRect();
      const d = Math.max(r.width, r.height) * 2;
      const dot = document.createElement("span");
      dot.className = "ripple";
      dot.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      el.appendChild(dot);
      window.setTimeout(() => dot.remove(), 700);
    };

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const onMove = (e) => {
      const el = e.target.closest ? e.target.closest(SPOT) : null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--sx", `${e.clientX - r.left}px`);
      el.style.setProperty("--sy", `${e.clientY - r.top}px`);
    };

    document.addEventListener("click", onClick);
    if (fine) document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointermove", onMove);
    };
  }, []);

  // Scroll progress + back-to-top
  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      document.documentElement.style.setProperty("--scroll", String(Math.round(window.scrollY)));
      setShowTop(window.scrollY > 700);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  const inDashboard = /^\/(customer|staff|owner)\//.test(pathname);

  return (
    <>
      <div className="cursor-glow" ref={glowRef} aria-hidden="true" />
      <div className="scroll-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      {!inDashboard && (
        <button
          type="button"
          className={`to-top ${showTop ? "show" : ""}`}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          tabIndex={showTop ? 0 : -1}
        >
          <ArrowUp size={22} />
        </button>
      )}
    </>
  );
}
