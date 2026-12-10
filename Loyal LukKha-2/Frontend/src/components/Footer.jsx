import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import BrandLogo from "./BrandLogo";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <BrandLogo tone="light" />
          <p>One Platform, Multiple Shops, Unlimited Rewards. Collect stamps, earn points and enjoy every visit.</p>
        </div>

        <div>
          <h4>Explore</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/how-it-works">How It Works</Link></li>
            <li><Link to="/features">Features</Link></li>
            <li><Link to="/shops">Explore Shops</Link></li>
          </ul>
        </div>

        <div>
          <h4>Account</h4>
          <ul>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/register">Create Customer Account</Link></li>
            <li><Link to="/login?role=Cafe%20Owner">Owner Login</Link></li>
            <li><Link to="/login?role=Staff">Staff Login</Link></li>
          </ul>
        </div>

        <div>
          <h4>Contact</h4>
          <ul className="footer-contact">
            <li><Mail size={16} /> <a href="mailto:info@loyallukkha.com">info@loyallukkha.com</a></li>
            <li><Phone size={16} /> <a href="tel:+919876543210">+91 98765 43210</a></li>
            <li><MapPin size={16} /> <span>Chennai, Tamil Nadu, India</span></li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Loyal LukKha. All rights reserved.</span>
        <span>Made with love for coffee lovers</span>
      </div>
    </footer>
  );
}

export default Footer;
