import { useEffect, useState } from "react";
import giftLogo from "../assets/loyal-lukkha-gift-icon.png";

/* Short branded opening screen, shown once per browser session. */
const KEY = "loyalLukkhaSplashSeen";

function alreadySeen() {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return true;
  }
}

export default function Splash() {
  const [phase, setPhase] = useState(() => (alreadySeen() ? "gone" : "show"));

  useEffect(() => {
    if (phase === "gone") return undefined;
    const hide = setTimeout(() => setPhase("out"), 1250);
    const done = setTimeout(() => {
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {
        /* storage unavailable: ignore */
      }
      setPhase("gone");
    }, 1900);
    return () => {
      clearTimeout(hide);
      clearTimeout(done);
    };
  }, [phase]);

  if (phase === "gone") return null;

  return (
    <div className={`splash ${phase === "out" ? "out" : ""}`} role="status" aria-label="Loading Loyal LukKha">
      <div className="splash-glow" aria-hidden="true" />
      <div className="splash-logo">
        <img src={giftLogo} alt="" />
      </div>
      <strong>Loyal LukKha</strong>
      <span>One Platform, Multiple Cafes, Unlimited Rewards.</span>
      <div className="splash-bar" aria-hidden="true"><i /></div>
    </div>
  );
}
