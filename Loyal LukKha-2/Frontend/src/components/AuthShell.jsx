import { Link } from "react-router-dom";
import { ArrowLeft, Check, Coffee, Gift, Sparkles, Star } from "lucide-react";
import BrandLogo from "./BrandLogo";
import StampCard from "./StampCard";
import Particles from "./Particles";

/* Split-screen layout shared by Login and Register.
   Left: brand panel (hidden on small phones). Right: the form. */
export default function AuthShell({ title, accent, text, benefits, stamps = 5, children }) {
  return (
    <main className="auth">
      <aside className="auth-panel">
        <div className="auth-panel-bg" aria-hidden="true">
          <Coffee className="deco d1" size={110} strokeWidth={1.2} />
          <Gift className="deco d2" size={130} strokeWidth={1.2} />
          <Star className="deco d3" size={70} strokeWidth={1.2} />
          <Sparkles className="deco d4" size={54} strokeWidth={1.2} />
        </div>

        <Particles count={12} />
        <div className="auth-panel-top">
          <BrandLogo tone="light" />
        </div>

        <div className="auth-panel-copy">
          <h1>
            {title} <span className="grad">{accent}</span>
          </h1>
          <p>{text}</p>
          <ul>
            {benefits.map((b) => (
              <li key={b}>
                <i><Check size={14} /></i> {b}
              </li>
            ))}
          </ul>
        </div>

        <div className="auth-panel-card">
          <div className="float-card auth-chip">
            <span className="fc-ico"><Coffee size={20} /></span>
            <div><b>+1 Stamp earned!</b><small>Keep collecting</small></div>
          </div>
          <StampCard filled={stamps} total={8} name="Your loyalty stamps" compact />
        </div>
      </aside>

      <section className="auth-main">
        <Link to="/" className="btn btn-sm auth-back" aria-label="Back to home">
          <ArrowLeft size={18} /> Back
        </Link>
        <div className="auth-card">{children}</div>
      </section>
    </main>
  );
}
