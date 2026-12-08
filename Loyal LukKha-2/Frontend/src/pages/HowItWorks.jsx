import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Coffee, Gift, PartyPopper, RotateCcw, ScanLine, Store, UserPlus, Users, UserRound } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageHero from "../components/PageHero";
import StampCard from "../components/StampCard";
import Confetti from "../components/Confetti";

const steps = [
  { icon: UserPlus, title: "Join & discover", text: "Create your free account in under a minute, then browse the cafes and shops taking part." },
  { icon: ScanLine, title: "Scan & collect", text: "Visit your favourite cafe, show your QR code, and your stamp or points are added by the team." },
  { icon: Gift, title: "Track & redeem", text: "Watch your card fill up on your dashboard, then redeem free drinks, treats and special offers." },
];

const roles = [
  { icon: UserRound, title: "Customers", text: "Collect stamps and points, check balances, and review every visit from a personal dashboard." },
  { icon: Users, title: "Staff", text: "Search a customer, add or deduct points and stamps, and record the reason in a few taps." },
  { icon: Store, title: "Cafe owners", text: "See customers, staff and transactions together, with simple charts of loyalty activity." },
];

const faqs = [
  { q: "Is Loyal LukKha free to use?", a: "Yes. Creating a customer account is free, and you can collect stamps and points at every participating shop." },
  { q: "Do I need to download anything?", a: "No download is needed. Loyal LukKha runs in your browser on any phone, tablet or computer." },
  { q: "How do I get my stamps?", a: "After your purchase, cafe staff add the stamps or points to your account. They appear on your dashboard straight away." },
  { q: "Can I use one account at many shops?", a: "Yes. One account and one card work across every participating shop and branch." },
  { q: "What if I change my phone?", a: "Just login again with your details on the new device. Your balance stays safely in your account." },
];

function HowItWorks() {
  const total = 8;
  const [stamps, setStamps] = useState(3);
  const unlocked = stamps >= total;

  return (
    <>
      <Navbar />
      <main>
        <PageHero
          art="how"
          chip="Your loyalty journey"
          title="Every Visit"
          accent="Counts!"
          text="Enjoy your coffee. Collect your stamps. Earn rewards at every shop you love."
        />

        <section className="section section-pull">
          <div className="container">
            <ol className="steps steps-lg">
              {steps.map((s, i) => {
                const Icon = s.icon;
                return (
                  <li className={`step ${i === 1 ? "step-dark" : ""}`} key={s.title}>
                    <span className="step-badge"><Icon size={34} /></span>
                    <small>Step {i + 1}</small>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Interactive demo */}
        <section className="section">
          <div className="container demo">
            <div className="demo-copy">
              <h2>Try a <span className="grad-dark">visit</span> yourself</h2>
              <p>
                Every time you buy something, the cafe adds a stamp to your card. Tap the button to see how
                your card fills up and when your reward unlocks.
              </p>
              <div className="demo-actions">
                <button type="button" className="btn btn-primary btn-lg" onClick={() => setStamps((s) => Math.min(total, s + 1))} disabled={unlocked}>
                  <Coffee size={20} /> Simulate a visit
                </button>
                <button type="button" className="btn btn-outline" onClick={() => setStamps(0)}>
                  <RotateCcw size={18} /> Reset
                </button>
              </div>
              <p className={`demo-note ${unlocked ? "ok" : ""}`} role="status">
                {unlocked ? (
                  <><PartyPopper size={18} /> Reward unlocked! Show your QR to redeem it.</>
                ) : (
                  <>{total - stamps} more {total - stamps === 1 ? "visit" : "visits"} to your reward</>
                )}
              </p>
            </div>
            <div className="demo-card">
              {unlocked && <Confetti count={44} />}
              <StampCard filled={stamps} total={total} name="Your loyalty stamps" />
            </div>
          </div>
        </section>

        {/* Roles */}
        <section className="section section-tint">
          <div className="container">
            <div className="section-head">
              <h2>One platform, <span className="grad-dark">three roles</span></h2>
              <p>Everyone gets a dashboard made for their job.</p>
            </div>
            <div className="role-grid">
              {roles.map((r) => {
                const Icon = r.icon;
                return (
                  <article className="role-card" key={r.title}>
                    <span className="ic"><Icon size={26} /></span>
                    <h3>{r.title}</h3>
                    <p>{r.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="section">
          <div className="container faq-wrap">
            <div className="section-head left">
              <h2>Questions, <span className="grad-dark">answered</span></h2>
              <p>Everything you might want to know before you start.</p>
            </div>
            <div className="faq">
              {faqs.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="container">
          <div className="cta-band">
            <div>
              <h2>Ready to make every visit rewarding?</h2>
              <p>Create your free account and start collecting today.</p>
            </div>
            <div className="cta-actions">
              <Link to="/register" className="btn btn-primary btn-lg">Get Started <ArrowRight size={20} /></Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default HowItWorks;
