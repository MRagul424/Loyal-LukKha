import { Link } from "react-router-dom";
import { Fragment, useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  CreditCard,
  Gift,
  Play,
  QrCode,
  ScanLine,
  Smartphone,
  Sparkles,
  Star,
  Store,
    UserPlus,
  Coffee,
  Layers,
  Cake,
  Percent,
  PartyPopper,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import StampCard from "../components/StampCard";
import Particles from "../components/Particles";
import heroImage from "../assets/cafe-hero.png";
import { shops } from "../data/shops";

const features = [
  { icon: CreditCard, title: "Digital Loyalty Cards", text: "Your card lives on your phone. No more paper cards to forget or lose." },
  { icon: QrCode, title: "QR Code Scanning", text: "Show your QR at the counter and your stamp is added in seconds." },
  { icon: Layers, title: "Stamps and Points", text: "Collect stamps for treats and points for bigger rewards, all in one place." },
  { icon: Gift, title: "Exciting Rewards", text: "Free drinks, treats and special offers as your card fills up." },
  { icon: Smartphone, title: "Easy Access", text: "Login from any phone, tablet or computer, any time you like." },
];

const rewardIdeas = [
  { icon: Coffee, title: "Free drink", text: "A free coffee or tea after a set number of stamps.", tone: "sky" },
  { icon: Cake, title: "Free treat", text: "A pastry, cake slice or dessert on the house.", tone: "purple" },
  { icon: Percent, title: "Discounts", text: "Percentage-off rewards for loyal regulars.", tone: "navy" },
  { icon: PartyPopper, title: "Special offers", text: "Surprise perks and limited-time offers from your shop.", tone: "deep" },
];

const steps = [
  { icon: UserPlus, title: "Join & Discover", text: "Create your free account and explore the cafes and shops near you." },
  { icon: ScanLine, title: "Scan & Collect", text: "Show your QR at the counter and collect a digital stamp every visit." },
  { icon: Gift, title: "Enjoy Rewards", text: "Fill your card and redeem free drinks, treats and special offers." },
];
const rotatingWords = ["Cafes,", "Shops,", "Bakeries,", "Stores,"];
function Home() {
  const marquee = [...shops, ...shops];
  const [activeWord, setActiveWord] = useState(0);

useEffect(() => {
  const interval = setInterval(() => {
    setActiveWord((current) => (current + 1) % rotatingWords.length);
  }, 2500);

  return () => clearInterval(interval);
}, []);
  // Gentle mouse parallax in the hero
  const handleMove = (e) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    el.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };

  return (
    <>
      <Navbar />

      <main>
        {/* ================= HERO ================= */}
        <section className="home-hero" onMouseMove={handleMove}>
          <div className="home-hero-bg" aria-hidden="true">
            <i className="hero-blob b1" />
            <i className="hero-blob b2" />
            <i className="hero-blob b3" />
          </div>
          <Particles count={16} />
          <div className="container home-hero-grid">
            <div className="hero-copy">
              <span className="chip chip-glass">
                <b>NEW</b> One card for every cafe you love
              </span>
              <h1>
  <span className="line">
    <span className="line-in">One Platform,</span>
  </span>

  <span className="line">
    <span className="line-in">
      Multiple{" "}
      <span className="rotator">
        {rotatingWords[activeWord]}
      </span>
      <span className="sr-only">
        Cafes, Shops, Bakeries, Stores
      </span>
    </span>
  </span>

  <span className="line">
    <span className="line-in">
      <span className="grad">Unlimited Rewards.</span>
    </span>
  </span>
</h1>
              <p>
                Discover your favourite cafes, collect digital stamps and points, and unlock exciting
                rewards, all in one simple, beautiful app.
              </p>
              <div className="hero-buttons">
                <Link to="/shops" className="btn btn-primary btn-lg">
                  Explore Cafes <ArrowRight size={20} />
                </Link>
                <Link to="/how-it-works" className="hero-play">
                  <span>
                    <Play size={18} fill="currentColor" />
                  </span>
                  How it works
                </Link>
              </div>
              <ul className="hero-points">
                <li><Check size={16} /> No paper cards</li>
                <li><Check size={16} /> QR in seconds</li>
                <li><Check size={16} /> Works across shops</li>
              </ul>
            </div>

            <div className="hero-visual">
              <div className="hero-arch">
                <img src={heroImage} alt="Coffee cup with a Loyal LukKha loyalty card" />
                <span className="steam-wisp w1" />
                <span className="steam-wisp w2" />
                <span className="steam-wisp w3" />
              </div>

              <div className="hero-spin" aria-hidden="true">
                <svg viewBox="0 0 150 150">
                  <defs>
                    <path id="spin-path" d="M75 75 m-56 0 a56 56 0 1 1 112 0 a56 56 0 1 1 -112 0" />
                  </defs>
                  <text>
                    <textPath href="#spin-path" textLength="345" lengthAdjust="spacing">SCAN • COLLECT • REDEEM • SCAN • COLLECT •</textPath>
                  </text>
                </svg>
                <span>
                  <Gift size={26} />
                </span>
              </div>

              <div className="float-card fc-1">
                <span className="fc-ico"><Coffee size={20} /></span>
                <div><b>+1 Stamp earned!</b><small>At your favourite cafe</small></div>
              </div>
              <div className="float-card fc-2">
                <span className="fc-ico purple"><Gift size={20} /></span>
                <div><b>Free coffee unlocked</b><small>Show QR to redeem</small></div>
              </div>
              <div className="float-card fc-3">
                <span className="fc-ico navy"><Star size={20} fill="currentColor" /></span>
                <div><b>Points added</b><small>Every purchase counts</small></div>
              </div>

              <StampCard className="hero-card" filled={5} total={8} name="Your loyalty stamps" compact />
            </div>
          </div>

          <div className="hero-waves" aria-hidden="true" />
        </section>

        {/* ================= CATEGORY MARQUEE ================= */}
        <section className="cat-strip" aria-label="Shop categories">
          <div className="cat-track">
            {marquee.map((s, i) => {
              const Icon = s.icon;
              return (
                <span className="cat-pill" key={`${s.name}-${i}`}>
                  <Icon size={18} /> {s.category}
                </span>
              );
            })}
          </div>
        </section>

        {/* ================= FEATURES ================= */}
        <section className="section">
          <div className="container">
            <div className="section-head">
              <h2>Everything you need to <span className="grad-dark">love every visit</span></h2>
              <p>Simple for customers. Powerful for cafe owners.</p>
            </div>

            <div className="bento">
              <article className="bento-card bento-main">
                <span className="ic ic-glass"><Gift size={28} /></span>
                <h3>One card. All your cafes.</h3>
                <p>Your stamps and points travel with you across every participating shop.</p>
                <StampCard filled={6} total={8} name="My loyalty card" className="bento-stamp" />
              </article>

              {features.slice(1, 5).map((f, i) => {
                const Icon = f.icon;
                return (
                  <article className={`bento-card ${i === 2 ? "bento-purple" : ""}`} key={f.title}>
                    <span className={`ic ${i === 2 ? "ic-glass" : ""}`}><Icon size={26} /></span>
                    <h3>{f.title}</h3>
                    <p>{f.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= HOW IT WORKS ================= */}
        <section className="section section-tint">
          <div className="container">
            <div className="section-head">
              <h2>Three steps to <span className="grad-dark">free rewards</span></h2>
              <p>Start collecting in under a minute.</p>
            </div>
            <ol className="steps">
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

        {/* ================= REWARD IDEAS ================= */}
        <section className="section">
          <div className="container">
            <div className="section-head">
              <h2>Rewards your favourite cafes <span className="grad-dark">can offer</span></h2>
              <p>Examples only. Each shop decides its own rewards.</p>
            </div>
            <div className="reward-grid">
              {rewardIdeas.map((r) => {
                const Icon = r.icon;
                return (
                  <article className={`reward-card tone-${r.tone}`} key={r.title}>
                    <span className="reward-ico"><Icon size={30} /></span>
                    <h3>{r.title}</h3>
                    <p>{r.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= AUDIENCE ================= */}
        <section className="section">
          <div className="container audience">
            <article className="aud-card">
              <span className="ic"><Coffee size={28} /></span>
              <h3>For Customers</h3>
              <p>Make every cafe visit rewarding with one card across all participating shops.</p>
              <ul>
                <li><Check size={16} /> Digital stamps and points</li>
                <li><Check size={16} /> Track rewards and history</li>
                <li><Check size={16} /> Free to join</li>
              </ul>
              <Link to="/register" className="btn btn-dark">Join as Customer <ArrowRight size={18} /></Link>
            </article>

            <article className="aud-card aud-dark">
              <span className="ic ic-glass"><Store size={28} /></span>
              <h3>For Cafe Owners</h3>
              <p>Build stronger customer connections and grow your loyalty programme with simple tools.</p>
              <ul>
                <li><Check size={16} /> Customer and staff management</li>
                <li><Check size={16} /> Live loyalty analytics</li>
                <li><Check size={16} /> Easy staff workflow</li>
              </ul>
              <Link to="/login?role=Cafe%20Owner" className="btn btn-primary">Owner Login <ArrowRight size={18} /></Link>
            </article>
          </div>
        </section>

        {/* ================= APP SHOWCASE ================= */}
        <section className="container">
          <div className="app-show">
            <div className="app-copy">
              <span className="chip chip-glass"><Smartphone size={15} /> Works on any phone</span>
              <h2>Your rewards, <span className="grad">always in your pocket</span></h2>
              <p>No more paper cards. Open Loyal LukKha, show your QR and watch your stamps fill up.</p>
              <ul>
                <li><i><Check size={16} /></i> Live stamp and points tracking</li>
                <li><i><Check size={16} /></i> A clear history of every visit</li>
                <li><i><Check size={16} /></i> One login for every shop</li>
              </ul>
              <Link to="/register" className="btn btn-primary btn-lg">Create Free Account <ArrowRight size={20} /></Link>
            </div>

            <div className="app-phone-wrap" aria-hidden="true">
              <div className="phone-mock">
                <div className="pm-top"><span>Hello there!</span><Sparkles size={18} /></div>
                <StampCard filled={5} total={8} name="My loyalty card" compact />
                <div className="pm-stats">
                  <div><small>Points</small><b>1,240</b></div>
                  <div><small>Stamps</small><b>5</b></div>
                </div>
                <div className="pm-row"><span>Free Coffee</span><em>3 to go</em></div>
                <div className="pm-row"><span>Visit history</span><em>View</em></div>
              </div>
              <div className="float-card pm-f1"><span className="fc-ico purple"><Gift size={20} /></span><div><b>Reward unlocked!</b><small>Free coffee</small></div></div>
              <div className="float-card pm-f2"><span className="fc-ico"><Coffee size={20} /></span><div><b>+1 Stamp</b><small>Just now</small></div></div>
            </div>
          </div>
        </section>

        {/* ================= RIBBON ================= */}
        <div className="ribbon-wrap" aria-hidden="true">
          <div className="ribbon">
            <div className="ribbon-track">
              {[0, 1].map((k) => (
                <div className="ribbon-group" key={k}>
                  {["Collect", "Earn", "Redeem", "Repeat"].map((w) => (
                    <Fragment key={`${k}-${w}`}>
                      <span>{w}</span>
                      <Star size={28} fill="currentColor" />
                    </Fragment>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ================= CTA ================= */}
        <section className="container">
          <div className="cta-band">
            <div>
              <h2>Ready to make every visit rewarding?</h2>
              <p>Join Loyal LukKha today. It is free for customers.</p>
            </div>
            <div className="cta-actions">
              <Link to="/register" className="btn btn-primary btn-lg">Create Account <ArrowRight size={20} /></Link>
              <Link to="/shops" className="btn btn-ghost btn-lg">Explore Shops</Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Home;
