
import React from "react";
import { Link } from "react-router-dom";
import {
  Users,
  QrCode,
  Coffee,
  Gift,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Star,
  Store,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/howItWorks.css";

function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Create Your Account",
      description:
        "Sign up for Loyal LukKha and discover participating cafes where your favourite experiences become rewarding.",
      icon: Users,
      tag: "Get Started",
    },
    {
      number: "02",
      title: "Join a Cafe",
      description:
        "Explore your favourite cafe, scan its QR code and join its digital loyalty programme in just a few moments.",
      icon: QrCode,
      tag: "Choose Your Cafe",
    },
    {
      number: "03",
      title: "Collect Stamps",
      description:
        "Make purchases at your participating cafe and collect digital stamps or points as you enjoy your favourites.",
      icon: Coffee,
      tag: "Earn Rewards",
    },
    {
      number: "04",
      title: "Redeem Rewards",
      description:
        "Complete your loyalty card and redeem exciting rewards offered by your favourite participating cafe.",
      icon: Gift,
      tag: "Enjoy Benefits",
    },
  ];

  return (
    <>
      <Navbar />

      <main className="how-page">
        {/* HERO SECTION */}
        <section className="how-hero">
          <div className="how-hero-decoration how-circle-one"></div>
          <div className="how-hero-decoration how-circle-two"></div>
          <div className="how-hero-decoration how-circle-three"></div>

          <div className="how-hero-content">
            <div className="how-eyebrow">
              <Sparkles size={16} />
              SIMPLE. SMART. REWARDING.
            </div>

            <h1>
              Your Coffee Journey,
              <span> Rewarded.</span>
            </h1>

            <p>
              Great coffee deserves great rewards. Discover how Loyal
              LukKha makes every cafe visit more enjoyable with a simple
              digital loyalty experience.
            </p>

            <div className="how-hero-actions">
              <Link to="/shops" className="how-primary-button">
                Explore Shops
                <ArrowRight size={19} />
              </Link>

              <a href="#how-steps" className="how-secondary-button">
                Discover How It Works
              </a>
            </div>

            <div className="how-hero-note">
              <span>
                <CheckCircle2 size={17} />
                Easy to use
              </span>
              <span>
                <CheckCircle2 size={17} />
                Digital rewards
              </span>
              <span>
                <CheckCircle2 size={17} />
                Multiple cafes
              </span>
            </div>
          </div>

          <div className="how-hero-visual">
            <div className="how-visual-glow"></div>

            <div className="how-visual-card">
              <div className="how-visual-top">
                <div className="how-visual-brand">
                  <span className="how-visual-logo">
                    <Gift size={24} />
                  </span>
                  <span>
                    <strong>Loyal LukKha</strong>
                    <small>Your loyalty journey</small>
                  </span>
                </div>

                <span className="how-visual-status">
                  <span></span>
                  Rewards
                </span>
              </div>

              <div className="how-coffee-art">
                <div className="how-coffee-circle">
                  <Coffee size={65} strokeWidth={1.5} />
                </div>
                <Sparkles className="how-sparkle-one" size={23} />
                <Star className="how-sparkle-two" size={19} />
              </div>

              <div className="how-visual-message">
                <strong>Every Visit Counts!</strong>
                <p>Enjoy your coffee. Collect your stamps.</p>
              </div>

              <div className="how-stamp-row">
                {[1, 2, 3, 4, 5].map((item) => (
                  <div className="how-stamp" key={item}>
                    <Coffee size={19} />
                  </div>
                ))}
                <div className="how-stamp how-stamp-empty">
                  <Gift size={20} />
                </div>
              </div>

              <div className="how-visual-bottom">
                <span>Keep collecting rewards</span>
                <Gift size={20} />
              </div>
            </div>

            <div className="how-floating-badge how-badge-top">
              <span className="how-floating-icon">
                <Star size={19} />
              </span>
              <span>
                <strong>Earn More</strong>
                <small>With every visit</small>
              </span>
            </div>

            <div className="how-floating-badge how-badge-bottom">
              <span className="how-floating-icon">
                <Gift size={19} />
              </span>
              <span>
                <strong>Enjoy Rewards</strong>
                <small>Make every visit count</small>
              </span>
            </div>
          </div>
        </section>

        {/* STEPS SECTION */}
        <section className="how-steps-section" id="how-steps">
          <div className="how-section-heading">
            <span className="how-section-label">
              <Sparkles size={15} />
              HOW IT WORKS
            </span>

            <h2>
              Four Simple Steps to
              <span> Great Rewards</span>
            </h2>

            <p>
              Getting started is simple. Follow these four steps and
              turn your everyday cafe visits into rewarding experiences.
            </p>
          </div>

          <div className="how-steps-grid">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <React.Fragment key={step.number}>
                  <article className="how-step-card">
                    <div className="how-step-card-top">
                      <span className="how-step-number">
                        {step.number}
                      </span>

                      <span className="how-step-icon">
                        <Icon size={30} strokeWidth={1.9} />
                      </span>
                    </div>

                    <span className="how-step-tag">{step.tag}</span>

                    <h3>{step.title}</h3>

                    <p>{step.description}</p>

                    <div className="how-step-bottom">
                      <span>STEP {step.number}</span>
                      <ArrowRight size={18} />
                    </div>
                  </article>

                  {index !== steps.length - 1 && (
                    <div className="how-step-connector">
                      <ArrowRight size={20} />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </section>

        {/* JOURNEY SECTION */}
        <section className="how-journey-section">
          <div className="how-journey-content">
            <div className="how-journey-icon">
              <Store size={34} />
            </div>

            <span className="how-section-label">
              YOUR LOYALTY JOURNEY
            </span>

            <h2>
              More Than Coffee.
              <span> It's an Experience.</span>
            </h2>

            <p>
              Discover participating cafes, enjoy your favourite
              purchases, collect digital stamps and make the most of
              the rewards waiting for you.
            </p>

            <div className="how-journey-points">
              <div>
                <CheckCircle2 size={19} />
                <span>Discover participating cafes</span>
              </div>

              <div>
                <CheckCircle2 size={19} />
                <span>Track your loyalty progress</span>
              </div>

              <div>
                <CheckCircle2 size={19} />
                <span>Enjoy cafe rewards</span>
              </div>
            </div>

            <Link to="/shops" className="how-journey-button">
              Explore Participating Shops
              <ArrowRight size={19} />
            </Link>
          </div>

          <div className="how-journey-visual">
            <div className="how-journey-circle">
              <div className="how-journey-center">
                <Gift size={48} />
                <strong>Loyal LukKha</strong>
                <small>Rewards made simple</small>
              </div>

              <div className="how-orbit-icon how-orbit-one">
                <Users size={24} />
              </div>

              <div className="how-orbit-icon how-orbit-two">
                <Coffee size={24} />
              </div>

              <div className="how-orbit-icon how-orbit-three">
                <QrCode size={24} />
              </div>

              <div className="how-orbit-icon how-orbit-four">
                <Gift size={24} />
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="how-final-cta">
          <div className="how-cta-decoration"></div>

          <div className="how-cta-content">
            <span>YOUR NEXT REWARD STARTS HERE</span>

            <h2>Ready to Make Every Visit Rewarding?</h2>

            <p>
              Join Loyal LukKha and start enjoying a better cafe
              loyalty experience.
            </p>

            <div className="how-cta-actions">
              <Link to="/register" className="how-cta-primary">
                Create Your Account
                <ArrowRight size={19} />
              </Link>

              <Link to="/shops" className="how-cta-secondary">
                Explore Shops
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default HowItWorks;






