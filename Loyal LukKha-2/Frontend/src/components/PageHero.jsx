import HeroArt from "./HeroArt";
import Particles from "./Particles";

/* Shared dark hero used by every public inner page. */
export default function PageHero({ art, chip, title, accent, text, children }) {
  return (
    <header className="page-hero">
      <div className="page-hero-bg" aria-hidden="true" />
      <Particles count={10} />
      <HeroArt name={art} />
      <div className="container page-hero-inner">
        {chip && <span className="chip chip-glass">{chip}</span>}
        <h1>
          {title} {accent && <span className="grad">{accent}</span>}
        </h1>
        {text && <p>{text}</p>}
        {children && <div className="page-hero-extra">{children}</div>}
      </div>
    </header>
  );
}
