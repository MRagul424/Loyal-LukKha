
import React from "react";
import BrandLogo from "./BrandLogo";

function Footer() {
  return (
    <footer className="simple-footer">
      <div className="footer-brand">
        <BrandLogo variant="navbar" />
      </div>

      <p>One Platform, Multiple Shops, Unlimited Rewards.</p>

      <p>
        © {new Date().getFullYear()} Loyal LukKha. All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;
