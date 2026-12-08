import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Check, Coffee, CreditCard, Gift, Layers, QrCode, Smartphone, Store } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageHero from "../components/PageHero";

const features = [
  { icon: CreditCard, title: "Digital Loyalty Cards", text: "A loyalty card that lives on your phone, so there is nothing to carry or lose." },
  { icon: QrCode, title: "QR Code Scanning", text: "A quick scan at the counter links every purchase to the right account." },
  { icon: Layers, title: "Stamps and Points", text: "Two ways to earn: stamps for treats, points for bigger rewards." },
  { icon: Gift, title: "Exciting Rewards", text: "Free drinks, treats and offers unlock as your balance grows." },
  { icon: Smartphone, title: "Easy Access", text: "Works in any browser on any device, with a layout made for phones." },
  { icon: BarChart3, title: "Track Your Progress", text: "Clear balances and a full history of every stamp and point." },
];

const customerList = ["One digital card for every shop", "Live stamps and points balance", "Full history of every visit", "Rewards that are easy to redeem"];
const ownerList = ["See customers, staff and transactions", "Charts of loyalty activity by branch", "Staff tools for quick adjustments", "A simple way to bring customers back"];

function Features() {
  return (
    <>
      <Navbar />
      <main>
        <PageHero
          art="features"
          chip="Everything in one place"
          title="Two Great"
          accent="Experiences."
          text="One platform that makes every visit rewarding for customers and every day easier for cafe owners."
        />

        <section className="section section-pull">
          <div className="container">
            <div className="feature-grid">
              {features.map((f, i) => {
                const Icon = f.icon;
                return (
                  <article className={`feature-card ${i === 1 ? "feature-dark" : ""}`} key={f.title}>
                    <span className={`ic ${i === 1 ? "ic-glass" : ""}`}><Icon size={26} /></span>
                    <h3>{f.title}</h3>
                    <p>{f.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container audience">
            <article className="aud-card">
              <span className="ic"><Coffee size={28} /></span>
              <h3>Make Every Cafe Visit Rewarding</h3>
              <p>For customers who love their local shops and want something back for coming often.</p>
              <ul>{customerList.map((t) => (<li key={t}><Check size={16} /> {t}</li>))}</ul>
              <Link to="/register" className="btn btn-dark">Join as Customer <ArrowRight size={18} /></Link>
            </article>
            <article className="aud-card aud-dark">
              <span className="ic ic-glass"><Store size={28} /></span>
              <h3>Build Stronger Customer Connections</h3>
              <p>For cafe owners who want to understand and reward their regular customers.</p>
              <ul>{ownerList.map((t) => (<li key={t}><Check size={16} /> {t}</li>))}</ul>
              <Link to="/register?role=Cafe%20Owner" className="btn btn-primary">Register your cafe <ArrowRight size={18} /></Link>
            </article>
          </div>
        </section>

        <section className="container">
          <div className="cta-band">
            <div>
              <h2>See it in action</h2>
              <p>Create a free account and explore your own dashboard in minutes.</p>
            </div>
            <div className="cta-actions">
              <Link to="/register" className="btn btn-primary btn-lg">Get Started <ArrowRight size={20} /></Link>
              <Link to="/how-it-works" className="btn btn-ghost btn-lg">How it works</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default Features;
