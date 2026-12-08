import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, SearchX, Store } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageHero from "../components/PageHero";
import { shops, shopFilters } from "../data/shops";

function Shops() {
  const [filter, setFilter] = useState("All");

  const visible = useMemo(() => shops.filter((s) => filter === "All" || s.filter === filter), [filter]);

  return (
    <>
      <Navbar />
      <main>
        <PageHero
          art="shops"
          chip="Discover • Enjoy • Repeat"
          title="Every Visit Has a"
          accent="Reward!"
          text="Explore cafes and shops where your Loyal LukKha card earns stamps and points."
        />

        <section className="section section-pull" id="shop-list">
          <div className="container">
            <div className="filter-row" role="tablist" aria-label="Shop categories">
              {shopFilters.map((f) => (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={filter === f}
                  className={`filter-chip ${filter === f ? "on" : ""}`}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ))}
              <span className="filter-count">{visible.length} {visible.length === 1 ? "place" : "places"}</span>
            </div>

            {visible.length > 0 ? (
              <div className="shop-grid">
                {visible.map((s) => {
                  const Icon = s.icon;
                  return (
                    <article className="shop-card" key={s.name}>
                      <div className={`shop-top tone-${s.tone}`}>
                        <Icon size={64} strokeWidth={1.6} />
                        <span className="shop-tag">{s.tag}</span>
                      </div>
                      <div className="shop-body">
                        <h3>{s.name}</h3>
                        <small>{s.category}</small>
                        <p>{s.description}</p>
                        <Link to="/register" className="shop-link">
                          Join to earn rewards <ArrowRight size={16} />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="empty">
                <SearchX size={40} />
                <h3>No places found</h3>
                <p>Try choosing another category.</p>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setFilter("All")}>
                  Show all
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="container">
          <div className="cta-band">
            <div>
              <h2>Own a cafe or shop?</h2>
              <p>Bring Loyal LukKha to your customers and watch regulars come back more often.</p>
            </div>
            <div className="cta-actions">
              <Link to="/register?role=Cafe%20Owner" className="btn btn-primary btn-lg"><Store size={20} /> Partner with us</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default Shops;
