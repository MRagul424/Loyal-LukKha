
import React from "react";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Gift,
  Coffee,
  QrCode,
  Smartphone,
  Award,
  TrendingUp,
  CreditCard,
  Users,
  Store,
  CheckCircle,
  CakeSlice,
  Utensils,
  Scissors,
  Mail,
  MapPin,
  Phone,
  Star,
  Headset,
  Clock,
  Send,
} from "lucide-react";

import Navbar from "../components/Navbar";
import cafeHero from "../assets/cafe-hero.png";
import "../styles/home.css";

function Home() {
  const contactDetails = [
    {
      icon: <Mail size={23} />,
      title: "General Enquiries",
      description: "For general questions",
      value: "info@loyallukkha.com",
      link: "mailto:info@loyallukkha.com",
    },
    {
      icon: <Phone size={23} />,
      title: "Phone Number",
      description: "Talk to our team",
      value: "+91 98765 43210",
      link: "tel:+919876543210",
    },
    {
      icon: <Headset size={23} />,
      title: "Customer Support",
      description: "We're here to help",
      value: "support@loyallukkha.com",
      link: "mailto:support@loyallukkha.com",
    },
    {
      icon: <MapPin size={23} />,
      title: "Our Location",
      description: "Find our location",
      value: "Chennai, Tamil Nadu, India",
      link: "https://www.google.com/maps/search/?api=1&query=Chennai%2C%20Tamil%20Nadu%2C%20India",
    },
  ];

  return (
    <>
      <Navbar />

      <main>
        {/* HOME */}
        <section className="hero-section" id="home">
          <div className="hero-container">
            <div className="hero-content">
              <div className="hero-badge">
                <Sparkles size={18} />
                Your Loyalty. Our Priority.
              </div>

              <h1>
                One Platform,
                <br />
                Multiple Cafes,
                <br />
                <span>Unlimited Rewards.</span>
              </h1>

              <p>
                Discover your favourite cafes, collect digital
                stamps and points, and unlock exciting rewards
                — all in one convenient platform.
              </p>

              <div className="hero-buttons">
                <a href="#shops" className="primary-btn">
                  Explore Cafes <ArrowRight size={20} />
                </a>

                <a href="#how-it-works" className="secondary-btn">
                  How It Works
                </a>
              </div>

              <div className="hero-note">
                <ShieldCheck size={21} />
                <span>
                  Simple, Smart and Convenient Digital Rewards
                </span>
              </div>
            </div>

            <div className="hero-image">
              <img
                src={cafeHero}
                alt="Loyal LukKha cafe coffee and loyalty card"
              />
            </div>
          </div>
        </section>

        {/* HIGHLIGHTS */}
        <section className="highlight-strip">
          <div className="highlight-item">
            <Coffee size={30} />
            <div>
              <h3>Discover Cafes</h3>
              <p>Find your favourite coffee spots</p>
            </div>
          </div>

          <div className="highlight-item">
            <Gift size={30} />
            <div>
              <h3>Collect Rewards</h3>
              <p>Earn stamps and points with purchases</p>
            </div>
          </div>

          <div className="highlight-item">
            <Award size={30} />
            <div>
              <h3>Enjoy Benefits</h3>
              <p>Unlock exciting loyalty rewards</p>
            </div>
          </div>
        </section>

      </main>
      {/* FOOTER */}
      <footer className="simple-footer">
        <div>
          <Gift size={23} />
          <strong>Loyal LukKha</strong>
        </div>
        <p>One Platform, Multiple Shops, Unlimited Rewards.</p>
        <p>© {new Date().getFullYear()} Loyal LukKha. All rights reserved.</p>
      </footer>
    </>
  );
}

export default Home;


// import React from "react";
// import { Link } from "react-router-dom";
// import {
//   Sparkles,
//   ArrowRight,
//   ShieldCheck,
//   Gift,
//   Coffee,
//   Award,
// } from "lucide-react";

// import Navbar from "../components/Navbar";
// import Footer from "../components/Footer";
// import cafeHero from "../assets/cafe-hero.png";
// import "../styles/home.css";

// function Home() {
//   return (
//     <>
//       <Navbar />

//       <main className="loyal-home">
//         {/* PREMIUM CAFE HERO */}
//         <section
//           className="hero-section"
//           id="home"
//           style={{
//             "--home-hero-image": `url("${cafeHero}")`,
//           }}
//         >
//           <div className="hero-container">
//             <div className="hero-content">
//               <div className="hero-badge">
//                 <Sparkles size={17} />
//                 Your Loyalty. Our Priority.
//               </div>

//               <h1>
//                 One Platform,
//                 <br />
//                 Multiple Cafes,
//                 <br />
//                 <span>Unlimited Rewards.</span>
//               </h1>

//               <p>
//                 Discover your favourite cafes, collect digital
//                 stamps and points, and unlock exciting rewards
//                 — all in one convenient platform.
//               </p>

//               <div className="hero-buttons">
//                 <Link to="/shops" className="primary-btn">
//                   Explore Cafes
//                   <ArrowRight size={19} />
//                 </Link>

//                 <Link to="/how-it-works" className="secondary-btn">
//                   How It Works
//                 </Link>
//               </div>

//               <div className="hero-note">
//                 <ShieldCheck size={21} />
//                 <span>
//                   Simple, Smart and Convenient Digital Rewards
//                 </span>
//               </div>
//             </div>
//           </div>

//           <div className="hero-bottom-label">
//             <span></span>
//             DISCOVER · COLLECT · REDEEM
//           </div>
//         </section>

//         {/* HIGHLIGHTS */}
//         <section className="highlight-strip">
//           <div className="highlight-item">
//             <div className="highlight-icon">
//               <Coffee size={27} />
//             </div>
//             <div>
//               <h3>Discover Cafes</h3>
//               <p>Find your favourite coffee spots</p>
//             </div>
//           </div>

//           <div className="highlight-item">
//             <div className="highlight-icon">
//               <Gift size={27} />
//             </div>
//             <div>
//               <h3>Collect Rewards</h3>
//               <p>Earn stamps and points with purchases</p>
//             </div>
//           </div>

//           <div className="highlight-item">
//             <div className="highlight-icon">
//               <Award size={27} />
//             </div>
//             <div>
//               <h3>Enjoy Benefits</h3>
//               <p>Unlock exciting loyalty rewards</p>
//             </div>
//           </div>
//         </section>
//       </main>

//       <Footer />
//     </>
//   );
// }

// export default Home;
