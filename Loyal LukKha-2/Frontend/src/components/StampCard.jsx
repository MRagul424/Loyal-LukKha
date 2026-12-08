import { Coffee, Gift } from "lucide-react";
import giftLogo from "../assets/loyal-lukkha-gift-icon.png";

/* Presentational loyalty card.
   filled = number of collected stamps, total = stamps needed for the reward. */
function StampCard({ filled = 0, total = 8, name = "Loyalty Card", className = "", compact = false }) {
  const done = Math.min(Number(filled) || 0, total);
  return (
    <div className={`stamp-card ${compact ? "compact" : ""} ${className}`.trim()}>
      <div className="stamp-card-top">
        <span className="stamp-card-brand">
          <img src={giftLogo} alt="" /> Loyal LukKha
        </span>
        <span className="stamp-card-count">
          {done}/{total}
        </span>
      </div>
      <small>{name}</small>
      <div className="stamp-grid" style={{ "--cols": Math.ceil(total / 2) }}>
        {Array.from({ length: total }).map((_, i) => {
          const last = i === total - 1;
          const on = i < done;
          return (
            <span key={i} className={`stamp ${on ? "on" : ""} ${last ? "gift" : ""}`} style={{ "--d": `${Math.min(i, 7) * 70}ms` }}>
              {last ? <Gift size={compact ? 14 : 18} /> : <Coffee size={compact ? 14 : 18} />}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export default StampCard;
