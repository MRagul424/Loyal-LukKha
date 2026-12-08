import { Link } from "react-router-dom";
import giftLogo from "../assets/loyal-lukkha-gift-icon.png";
import fullLogo from "../assets/loyal-lukkha-full-logo.png";

/* variant: "navbar" (icon + wordmark) | "full" (stacked logo image)
   tone:    "dark" (purple wordmark on light) | "light" (white wordmark on navy) */
function BrandLogo({ variant = "navbar", to = "/", className = "", tone = "dark" }) {
  if (variant === "full") {
    return (
      <Link to={to} className={`brand-full ${className}`.trim()} aria-label="Loyal LukKha home">
        <img src={fullLogo} alt="Loyal LukKha" />
      </Link>
    );
  }
  return (
    <Link to={to} className={`brand brand-${tone} ${className}`.trim()} aria-label="Loyal LukKha home">
      <img src={giftLogo} alt="" aria-hidden="true" />
      <span>Loyal LukKha</span>
    </Link>
  );
}

export default BrandLogo;
