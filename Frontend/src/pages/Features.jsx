
import React from "react";
import { Link } from "react-router-dom";
import {
  CreditCard,
  QrCode,
  Award,
  Gift,
  Smartphone,
  TrendingUp,
  Users,
  Store,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Coffee,
  Star,
  ShieldCheck,
  Zap,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/features.css";

function Features() {
  const features = [
    {
      icon: CreditCard,
      title: "Digital Loyalty Cards",
      description:
        "Keep all your cafe loyalty cards together in one convenient digital platform.",
      tag: "Smart & Simple",
    },
    {
      icon: QrCode,
      title: "QR Code Scanning",
      description:
        "Join participating cafe loyalty programmes and collect rewards using QR codes.",
      tag: "Quick Access",
    },
    {
      icon: Award,
      title: "Stamps and Points",
      description:
        "Earn digital stamps and points whenever you make purchases at participating cafes.",
      tag: "Earn More",
    },
    {
      icon: Gift,
      title: "Exciting Rewards",
      description:
        "Redeem free coffee, discounts and other exciting rewards offered by your cafes.",
      tag: "Enjoy Benefits",
    },
    {
      icon: Smartphone,
      title: "Easy Access",
      description:
        "Access your loyalty cards and reward progress from your mobile or computer.",
      tag: "Anytime Access",
    },
    {
      icon: TrendingUp,
      title: "Track Your Progress",
      description:
        "Keep track of collected stamps, points and available rewards in one place.",
      tag: "Stay Updated",
    },
  ];

  const customerBenefits = [
    "Manage multiple cafe loyalty cards",
    "Collect digital stamps and points",
    "Track rewards and purchase history",
    "Redeem exciting cafe rewards",
  ];

  const ownerBenefits = [
    "Create digital loyalty programmes",
    "Manage customers and staff",
    "Manage multiple cafe branches",
    "Track loyalty activity and rewards",
  ];

  return (
    <>
      <Navbar />

      <main className="features-page">

        {/* =================================
            HERO SECTION
        ================================= */}

        <section className="features-hero">
          <div className="features-hero-circle features-circle-one"></div>
          <div className="features-hero-circle features-circle-two"></div>
          <div className="features-hero-circle features-circle-three"></div>

          <div className="features-hero-content">
            <div className="features-eyebrow">
              <Sparkles size={16} />
              DISCOVER LOYAL LUKKHA
            </div>

            <h1>
              Powerful Features.
              <span> Rewarding Experiences.</span>
            </h1>

            <p>
              Everything you need to make cafe loyalty simple.
              Discover smarter ways to collect rewards, manage loyalty
              programmes and enjoy every cafe visit.
            </p>

            <div className="features-hero-actions">
              <Link to="/register" className="features-primary-button">
                Get Started
                <ArrowRight size={19} />
              </Link>

              <a href="#all-features" className="features-secondary-button">
                Explore Features
              </a>
            </div>

            <div className="features-hero-points">
              <span>
                <CheckCircle size={17} />
                Simple Experience
              </span>
              <span>
                <CheckCircle size={17} />
                Digital Rewards
              </span>
              <span>
                <CheckCircle size={17} />
                Multiple Cafes
              </span>
            </div>
          </div>

          <div className="features-hero-visual">
            <div className="features-visual-glow"></div>

            <div className="features-preview-card">
              <div className="features-preview-header">
                <div className="features-preview-brand">
                  <span className="features-preview-logo">
                    <Gift size={23} />
                  </span>
                  <span>
                    <strong>Loyal LukKha</strong>
                    <small>Your loyalty companion</small>
                  </span>
                </div>

                <span className="features-preview-star">
                  <Star size={17} fill="currentColor" />
                </span>
              </div>

              <div className="features-preview-welcome">
                <span>YOUR REWARDS JOURNEY</span>
                <h3>Every Visit Counts!</h3>
                <p>Collect stamps and enjoy more rewards.</p>
              </div>

              <div className="features-preview-stamps">
                {[1, 2, 3, 4, 5].map((item) => (
                  <div className="features-preview-stamp" key={item}>
                    <Coffee size={19} />
                  </div>
                ))}
                <div className="features-preview-stamp empty">
                  <Gift size={20} />
                </div>
              </div>

              <div className="features-preview-info">
                <div>
                  <span>Digital Loyalty</span>
                  <strong>Made Simple</strong>
                </div>
                <div className="features-preview-info-icon">
                  <Award size={25} />
                </div>
              </div>

              <div className="features-preview-footer">
                <span>
                  <ShieldCheck size={16} />
                  Your loyalty experience
                </span>
                <Zap size={18} />
              </div>
            </div>

            <div className="features-floating-card features-float-top">
              <span className="features-floating-icon">
                <QrCode size={20} />
              </span>
              <span>
                <strong>Scan & Collect</strong>
                <small>Easy digital access</small>
              </span>
            </div>

            <div className="features-floating-card features-float-bottom">
              <span className="features-floating-icon">
                <Gift size={20} />
              </span>
              <span>
                <strong>Enjoy Rewards</strong>
                <small>Make visits rewarding</small>
              </span>
            </div>
          </div>
        </section>

        {/* =================================
            FEATURES GRID
        ================================= */}

        <section className="features-list-section" id="all-features">
          <div className="features-section-heading">
            <span className="features-section-label">
              <Sparkles size={15} />
              OUR FEATURES
            </span>

            <h2>
              Everything You Need
              <span> in One Place</span>
            </h2>

            <p>
              A smarter way for cafe customers and business owners
              to manage loyalty rewards and create better experiences.
            </p>
          </div>

          <div className="features-grid-premium">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <article className="features-premium-card" key={feature.title}>
                  <div className="features-card-top">
                    <span className="features-card-icon">
                      <Icon size={28} strokeWidth={1.9} />
                    </span>

                    <span className="features-card-number">
                      0{index + 1}
                    </span>
                  </div>

                  <span className="features-card-tag">
                    {feature.tag}
                  </span>

                  <h3>{feature.title}</h3>

                  <p>{feature.description}</p>

                  <div className="features-card-bottom">
                    <span>LOYAL LUKKHA</span>
                    <ArrowRight size={18} />
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* =================================
            CUSTOMER AND OWNER BENEFITS
        ================================= */}

        <section className="features-audience-section">
          <div className="features-section-heading">
            <span className="features-section-label">
              <Users size={15} />
              MADE FOR EVERYONE
            </span>

            <h2>
              One Platform.
              <span> Two Great Experiences.</span>
            </h2>

            <p>
              Loyal LukKha brings customers and cafe owners together
              through a convenient loyalty experience.
            </p>
          </div>

          <div className="features-audience-grid">

            {/* CUSTOMER CARD */}

            <article className="features-audience-card customer-benefit-card">
              <div className="features-audience-top">
                <span className="features-audience-icon">
                  <Users size={30} />
                </span>
                <span className="features-audience-label">
                  FOR CUSTOMERS
                </span>
              </div>

              <h3>Make Every Cafe Visit Rewarding</h3>

              <p>
                Enjoy a convenient loyalty experience across
                participating cafes. Keep your rewards organised
                and enjoy the benefits of every visit.
              </p>

              <div className="features-audience-divider"></div>

              <ul>
                {customerBenefits.map((benefit) => (
                  <li key={benefit}>
                    <CheckCircle size={18} />
                    {benefit}
                  </li>
                ))}
              </ul>

              <div className="features-audience-footer">
                <span>Enjoy more with every visit</span>
                <Coffee size={22} />
              </div>
            </article>

            {/* CAFE OWNER CARD */}

            <article className="features-audience-card owner-benefit-card">
              <div className="features-audience-top">
                <span className="features-audience-icon">
                  <Store size={30} />
                </span>
                <span className="features-audience-label">
                  FOR CAFE OWNERS
                </span>
              </div>

              <h3>Build Stronger Customer Connections</h3>

              <p>
                Manage your cafe loyalty programme, support your staff
                and create rewarding experiences that encourage
                customers to return.
              </p>

              <div className="features-audience-divider"></div>

              <ul>
                {ownerBenefits.map((benefit) => (
                  <li key={benefit}>
                    <CheckCircle size={18} />
                    {benefit}
                  </li>
                ))}
              </ul>

              <div className="features-audience-footer">
                <span>Grow your cafe loyalty programme</span>
                <TrendingUp size={22} />
              </div>
            </article>
          </div>
        </section>

        {/* =================================
            BENEFITS HIGHLIGHT
        ================================= */}

        <section className="features-highlight-section">
          <div className="features-highlight-content">
            <span className="features-section-label">
              <Star size={15} />
              WHY LOYAL LUKKHA
            </span>

            <h2>
              Your Favourite Cafes.
              <span> Your Rewards. One Platform.</span>
            </h2>

            <p>
              No need to keep track of multiple physical loyalty cards.
              Enjoy a simple digital experience that brings participating
              cafe loyalty programmes together.
            </p>

            <div className="features-highlight-points">
              <div>
                <span className="features-highlight-point-icon">
                  <Smartphone size={22} />
                </span>
                <span>
                  <strong>Convenient Access</strong>
                  <small>Access your loyalty experience digitally.</small>
                </span>
              </div>

              <div>
                <span className="features-highlight-point-icon">
                  <Award size={22} />
                </span>
                <span>
                  <strong>Rewarding Visits</strong>
                  <small>Collect stamps and enjoy available rewards.</small>
                </span>
              </div>

              <div>
                <span className="features-highlight-point-icon">
                  <Store size={22} />
                </span>
                <span>
                  <strong>Multiple Cafes</strong>
                  <small>Discover participating cafe experiences.</small>
                </span>
              </div>
            </div>

            <Link to="/how-it-works" className="features-learn-button">
              Learn How It Works
              <ArrowRight size={19} />
            </Link>
          </div>

          <div className="features-highlight-visual">
            <div className="features-highlight-circle">
              <div className="features-highlight-center">
                <Gift size={48} />
                <strong>Loyal LukKha</strong>
                <small>One Platform, Multiple Shops</small>
              </div>

              <span className="features-orbit features-orbit-one">
                <Coffee size={24} />
              </span>

              <span className="features-orbit features-orbit-two">
                <QrCode size={24} />
              </span>

              <span className="features-orbit features-orbit-three">
                <Award size={24} />
              </span>

              <span className="features-orbit features-orbit-four">
                <Store size={24} />
              </span>
            </div>
          </div>
        </section>

        {/* =================================
            FINAL CTA
        ================================= */}

        <section className="features-final-cta">
          <div className="features-cta-decoration"></div>

          <div className="features-cta-content">
            <span>START YOUR REWARDING JOURNEY</span>

            <h2>
              Ready to Experience Smarter Cafe Loyalty?
            </h2>

            <p>
              Join Loyal LukKha and discover a better way to enjoy
              your favourite participating cafes.
            </p>

            <div className="features-cta-actions">
              <Link to="/register" className="features-cta-primary">
                Create Your Account
                <ArrowRight size={19} />
              </Link>

              <Link to="/shops" className="features-cta-secondary">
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

export default Features;
 