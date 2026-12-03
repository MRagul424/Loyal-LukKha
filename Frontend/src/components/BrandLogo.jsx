
import React from "react";
import { Link } from "react-router-dom";
import "../styles/brandLogo.css";

import giftLogo from "../assets/loyal-lukkha-gift-icon.png";
import fullLogo from "../assets/loyal-lukkha-full-logo.png";

function BrandLogo({ variant = "navbar", to = "/", className = "" }) {
  if (variant === "full") {
    return (
      <Link
        to={to}
        className={`ll-brand-full ${className}`.trim()}
        aria-label="Loyal LukKha home"
      >
        <img
          src={fullLogo}
          alt="Loyal LukKha"
          className="ll-brand-full-image"
        />
      </Link>
    );
  }

  return (
    <Link
      to={to}
      className={`ll-brand-navbar ${className}`.trim()}
      aria-label="Loyal LukKha home"
    >
      <img
        src={giftLogo}
        alt=""
        className="ll-brand-icon"
        aria-hidden="true"
      />
      <span>Loyal LukKha</span>
    </Link>
  );
}

export default BrandLogo;
