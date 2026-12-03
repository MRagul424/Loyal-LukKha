
import React from "react";
import { Link } from "react-router-dom";
import {
  Coffee,
  Utensils,
  Cake,
  IceCream,
  CupSoda,
  Pizza,
  ArrowRight,
  MapPin,
  Sparkles,
  Star,
  Store,
  Gift,
  CheckCircle,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/shops.css";

const shops = [
  {
    name: "Coffee House",
    category: "Coffee & Beverages",
    description: "Enjoy freshly brewed coffee and your favourite beverages.",
    icon: Coffee,
    tag: "Coffee Lovers",
    number: "01",
  },
  {
    name: "Sweet Treats",
    category: "Bakery & Desserts",
    description: "Discover delicious cakes, pastries and sweet delights.",
    icon: Cake,
    tag: "Sweet Moments",
    number: "02",
  },
  {
    name: "Food Corner",
    category: "Restaurant",
    description: "Enjoy tasty meals and make every visit rewarding.",
    icon: Utensils,
    tag: "Food & Dining",
    number: "03",
  },
  {
    name: "Ice Cream Hub",
    category: "Ice Cream & Desserts",
    description: "Make your day sweeter with refreshing ice cream treats.",
    icon: IceCream,
    tag: "Cool Treats",
    number: "04",
  },
  {
    name: "Fresh Juice Bar",
    category: "Juices & Drinks",
    description: "Refresh yourself with fresh juices and cool drinks.",
    icon: CupSoda,
    tag: "Fresh & Healthy",
    number: "05",
  },
  {
    name: "Pizza Station",
    category: "Fast Food",
    description: "Enjoy delicious bites and your favourite pizza flavours.",
    icon: Pizza,
    tag: "Quick Bites",
    number: "06",
  },
];

function Shops() {
  return (
    <>
      <Navbar />

      <main className="shops-page">

        {/* HERO SECTION */}
        <section className="shops-hero">
          <div className="shops-hero-decoration shops-decoration-one"></div>
          <div className="shops-hero-decoration shops-decoration-two"></div>
          <div className="shops-hero-decoration shops-decoration-three"></div>

          <div className="shops-hero-content">
            <span className="shops-eyebrow">
              <Sparkles size={15} />
              DISCOVER YOUR FAVOURITE PLACES
            </span>

            <h1>
              Explore Amazing
              <span> Cafes & Shops</span>
            </h1>

            <p>
              Discover exciting cafes, explore delicious experiences and
              enjoy rewarding moments with Loyal LukKha.
            </p>

            <div className="shops-hero-actions">
              <a href="#shop-list" className="shops-primary-button">
                Explore Shops <ArrowRight size={17} />
              </a>

              <Link to="/how-it-works" className="shops-secondary-button">
                How It Works
              </Link>
            </div>

            <div className="shops-hero-points">
              <span><CheckCircle size={16} /> Discover new places</span>
              <span><CheckCircle size={16} /> Collect rewards</span>
              <span><CheckCircle size={16} /> Enjoy every visit</span>
            </div>
          </div>

          <div className="shops-hero-visual">
            <div className="shops-visual-glow"></div>

            <div className="shops-showcase-card">
              <div className="shops-showcase-top">
                <div className="shops-showcase-icon">
                  <Coffee size={29} />
                </div>
                <span className="shops-showcase-badge">
                  <Star size={13} fill="currentColor" /> YOUR NEXT FAVOURITE
                </span>
              </div>

              <div className="shops-showcase-art">
                <div className="shops-showcase-circle">
                  <Coffee size={72} strokeWidth={1.3} />
                </div>
                <span className="shops-art-sparkle sparkle-one">✦</span>
                <span className="shops-art-sparkle sparkle-two">✧</span>
                <span className="shops-art-sparkle sparkle-three">✦</span>
              </div>

              <div className="shops-showcase-details">
                <span>DISCOVER • ENJOY • REPEAT</span>
                <h3>Every Visit Has a Reward!</h3>
                <p>Your favourite places, all in one platform.</p>
              </div>

              <div className="shops-showcase-footer">
                <span><Gift size={16} /> Special rewards await</span>
                <ArrowRight size={18} />
              </div>
            </div>

            <div className="shops-floating-note shops-note-top">
              <div><Store size={19} /></div>
              <span><strong>Explore More</strong><small>Find your favourites</small></span>
            </div>

            <div className="shops-floating-note shops-note-bottom">
              <div><Gift size={19} /></div>
              <span><strong>Earn Rewards</strong><small>Make every visit count</small></span>
            </div>
          </div>
        </section>

        {/* SHOP LIST SECTION */}
        <section className="shops-section" id="shop-list">
          <div className="shops-section-heading">
            <span className="shops-section-label">
              <Store size={15} /> OUR SHOP COLLECTION
            </span>

            <h2>
              Find Your Next
              <span> Favourite Spot</span>
            </h2>

            <p>
              From refreshing coffee to delicious desserts, discover
              different experiences and make every visit special.
            </p>
          </div>

          <div className="shops-grid">
            {shops.map((shop) => {
              const Icon = shop.icon;

              return (
                <article className="shop-card" key={shop.number}>
                  <div className="shop-card-top">
                    <span className="shop-number">{shop.number}</span>
                    <span className="shop-card-tag">{shop.tag}</span>
                  </div>

                  <div className="shop-icon">
                    <Icon size={31} strokeWidth={1.8} />
                  </div>

                  <span className="shop-category">{shop.category}</span>

                  <h3>{shop.name}</h3>

                  <p>{shop.description}</p>

                  <div className="shop-card-bottom">
                    <span>DISCOVER MORE</span>
                    <span className="shop-arrow">
                      <ArrowRight size={17} />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="shops-info-note">
            <Sparkles size={19} />
            <p>
              More exciting shops and rewarding experiences are coming soon!
            </p>
          </div>
        </section>

        {/* BOTTOM CTA */}
        <section className="shops-cta">
          <div className="shops-cta-decoration"></div>

          <div className="shops-cta-content">
            <span>YOUR REWARDS JOURNEY STARTS HERE</span>

            <h2>
              Visit More. Collect More.
              <br />
              Enjoy More Rewards.
            </h2>

            <p>
              Join Loyal LukKha and turn your everyday cafe visits
              into rewarding experiences.
            </p>

            <div className="shops-cta-actions">
              <Link to="/register" className="shops-cta-primary">
                Get Started <ArrowRight size={17} />
              </Link>

              <Link to="/" className="shops-cta-secondary">
                Back to Home
              </Link>
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}

export default Shops;
