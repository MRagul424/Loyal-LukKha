
// import React from "react";
// import {
//   Mail,
//   MapPin,
//   Phone,
//   Star,
//   Headset,
//   Clock,
//   Send,
//   CheckCircle,
//   ArrowRight,
//   Sparkles,
//   MessageCircle,
//   Coffee,
// } from "lucide-react";

// import Navbar from "../components/Navbar";
// import Footer from "../components/Footer";
// import "../styles/contact.css";

// function Contact() {
//   const contactDetails = [
//     {
//       icon: <Mail size={23} />,
//       title: "General Enquiries",
//       description: "For general questions",
//       value: "info@loyallukkha.com",
//       link: "mailto:info@loyallukkha.com",
//       label: "SEND AN EMAIL",
//     },
//     {
//       icon: <Phone size={23} />,
//       title: "Phone Number",
//       description: "Talk directly to our team",
//       value: "+91 98765 43210",
//       link: "tel:+919876543210",
//       label: "CALL OUR TEAM",
//     },
//     {
//       icon: <Headset size={23} />,
//       title: "Customer Support",
//       description: "We're here when you need us",
//       value: "support@loyallukkha.com",
//       link: "mailto:support@loyallukkha.com",
//       label: "GET SUPPORT",
//     },
//     {
//       icon: <MapPin size={23} />,
//       title: "Our Location",
//       description: "Visit or find us here",
//       value: "Chennai, Tamil Nadu, India",
//       link: "https://www.google.com/maps/search/?api=1&query=Chennai%2C%20Tamil%20Nadu%2C%20India",
//       label: "VIEW LOCATION",
//       external: true,
//     },
//   ];

//   return (
//     <>
//       <Navbar />

//       <main className="contact-page">
//         {/* HERO SECTION */}
//         <section className="contact-hero">
//           <div className="contact-hero-orb contact-orb-one"></div>
//           <div className="contact-hero-orb contact-orb-two"></div>

//           <div className="contact-hero-container">
//             <div className="contact-hero-content">
//               <span className="contact-eyebrow">
//                 <Sparkles size={15} />
//                 WE'D LOVE TO HEAR FROM YOU
//               </span>

//               <h1>
//                 Let's Start a
//                 <span> Conversation.</span>
//               </h1>

//               <p>
//                 Have a question, need assistance, or want to partner with
//                 Loyal LukKha? Our team is always happy to connect with you.
//               </p>

//               <a href="#contact-details" className="contact-hero-button">
//                 Get In Touch
//                 <ArrowRight size={18} />
//               </a>

//               <div className="contact-hero-trust">
//                 <div className="contact-trust-icon">
//                   <MessageCircle size={19} />
//                 </div>
//                 <div>
//                   <strong>We're always listening</strong>
//                   <span>Your questions matter to us.</span>
//                 </div>
//               </div>
//             </div>

//             <div className="contact-hero-visual">
//               <div className="contact-visual-glow"></div>

//               <div className="contact-main-illustration">
//                 <div className="contact-illustration-top">
//                   <span className="contact-illustration-dot"></span>
//                   <span className="contact-illustration-dot"></span>
//                   <span className="contact-illustration-dot"></span>
//                   <span className="contact-illustration-label">
//                     LOYAL LUKKHA
//                   </span>
//                 </div>

//                 <div className="contact-illustration-icon">
//                   <Coffee size={57} strokeWidth={1.5} />
//                 </div>

//                 <h3>We're Here for You!</h3>
//                 <p>Good conversations make great connections.</p>

//                 <div className="contact-illustration-line"></div>

//                 <div className="contact-illustration-footer">
//                   <span>
//                     <CheckCircle size={15} />
//                     Friendly Support
//                   </span>
//                   <Star size={19} />
//                 </div>
//               </div>

//               <div className="contact-floating-card contact-float-top">
//                 <div className="contact-float-icon">
//                   <Mail size={19} />
//                 </div>
//                 <div>
//                   <strong>Quick Response</strong>
//                   <span>We're happy to help</span>
//                 </div>
//               </div>

//               <div className="contact-floating-card contact-float-bottom">
//                 <div className="contact-float-icon">
//                   <Headset size={19} />
//                 </div>
//                 <div>
//                   <strong>Customer Care</strong>
//                   <span>Here for your questions</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </section>

//         {/* CONTACT DETAILS */}
//         <section
//           className="contact-details-section"
//           id="contact-details"
//         >
//           <div className="contact-section-heading">
//             <span className="contact-section-tag">CONTACT INFORMATION</span>
//             <h2>We're Just a <span>Message Away</span></h2>
//             <p>
//               Choose the easiest way to reach our team. We're looking forward
//               to hearing from you.
//             </p>
//           </div>

//           <div className="contact-details-grid">
//             {contactDetails.map((item, index) => (
//               <a
//                 href={item.link}
//                 key={item.title}
//                 className="contact-detail-card"
//                 target={item.external ? "_blank" : undefined}
//                 rel={item.external ? "noreferrer" : undefined}
//               >
//                 <div className="contact-detail-card-top">
//                   <div className="contact-detail-icon">
//                     {item.icon}
//                   </div>
//                   <span className="contact-detail-number">
//                     0{index + 1}
//                   </span>
//                 </div>

//                 <h3>{item.title}</h3>
//                 <p>{item.description}</p>

//                 <strong className="contact-detail-value">
//                   {item.value}
//                 </strong>

//                 <div className="contact-detail-action">
//                   {item.label}
//                   <ArrowRight size={17} />
//                 </div>
//               </a>
//             ))}
//           </div>

//           <div className="contact-availability">
//             <div className="contact-availability-icon">
//               <Clock size={22} />
//             </div>
//             <div>
//               <strong>Need assistance?</strong>
//               <p>
//                 Send us an email anytime. We'll get back to you as soon as
//                 possible.
//               </p>
//             </div>
//             <a href="mailto:support@loyallukkha.com">
//               Email Support <ArrowRight size={16} />
//             </a>
//           </div>
//         </section>

//         {/* CAFE OWNER SECTION */}
//         <section className="contact-partner-section">
//           <div className="contact-partner-card">
//             <div className="contact-partner-decoration contact-partner-decoration-one"></div>
//             <div className="contact-partner-decoration contact-partner-decoration-two"></div>

//             <div className="contact-partner-content">
//               <span className="contact-partner-tag">
//                 <Star size={15} />
//                 GROW WITH LOYAL LUKKHA
//               </span>

//               <h2>
//                 Own a Cafe?
//                 <span> Let's Partner Together!</span>
//               </h2>

//               <p>
//                 Bring your cafe into the Loyal LukKha platform. Connect with
//                 customers, encourage repeat visits, and make every visit
//                 more rewarding.
//               </p>

//               <div className="contact-partner-benefits">
//                 <div>
//                   <CheckCircle size={19} />
//                   Friendly onboarding support
//                 </div>
//                 <div>
//                   <CheckCircle size={19} />
//                   Better customer engagement
//                 </div>
//                 <div>
//                   <CheckCircle size={19} />
//                   Reward your regular customers
//                 </div>
//               </div>

//               <a
//                 href="mailto:support@loyallukkha.com?subject=Cafe%20Partnership%20Enquiry"
//                 className="contact-partner-button"
//               >
//                 <Send size={17} />
//                 Discuss a Partnership
//                 <ArrowRight size={17} />
//               </a>
//             </div>

//             <div className="contact-partner-visual">
//               <div className="contact-partner-circle">
//                 <div className="contact-partner-coffee">
//                   <Coffee size={76} strokeWidth={1.4} />
//                 </div>
//                 <div className="contact-partner-star partner-star-one">
//                   <Star size={23} />
//                 </div>
//                 <div className="contact-partner-star partner-star-two">
//                   <Sparkles size={22} />
//                 </div>
//               </div>
//               <span className="contact-partner-caption">
//                 YOUR CAFE. YOUR CUSTOMERS. MORE REWARDS.
//               </span>
//             </div>
//           </div>
//         </section>

//         {/* FINAL CTA */}
//         <section className="contact-final-section">
//           <div className="contact-final-content">
//             <span>LET'S MAKE SOMETHING GREAT</span>
//             <h2>Every Great Connection Starts Here.</h2>
//             <p>
//               Thank you for being part of the Loyal LukKha community.
//               We're excited to connect with you!
//             </p>
//             <a href="mailto:info@loyallukkha.com">
//               Say Hello <ArrowRight size={18} />
//             </a>
//           </div>
//         </section>
//       </main>

//       <Footer />
//     </>
//   );
// }

// export default Contact;







import React from "react";
import {
  Mail,
  MapPin,
  Phone,
  Star,
  Headset,
  Clock,
  Send,
  CheckCircle,
  ArrowRight,
  Sparkles,
  MessageCircle,
  Coffee,
  Heart,
  ShieldCheck,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/contact.css";

function Contact() {
  const contactDetails = [
    {
      icon: <Mail size={24} />,
      number: "01",
      title: "General Enquiries",
      description: "Questions about Loyal LukKha?",
      value: "info@loyallukkha.com",
      action: "SEND AN EMAIL",
      link: "mailto:info@loyallukkha.com",
    },
    {
      icon: <Phone size={24} />,
      number: "02",
      title: "Phone Number",
      description: "Speak directly with our team.",
      value: "+91 98765 43210",
      action: "CALL OUR TEAM",
      link: "tel:+919876543210",
    },
    {
      icon: <Headset size={24} />,
      number: "03",
      title: "Customer Support",
      description: "We're ready to help you.",
      value: "support@loyallukkha.com",
      action: "GET SUPPORT",
      link: "mailto:support@loyallukkha.com",
    },
    {
      icon: <MapPin size={24} />,
      number: "04",
      title: "Our Location",
      description: "Find us in the heart of Tamil Nadu.",
      value: "Chennai, Tamil Nadu, India",
      action: "VIEW LOCATION",
      link: "https://www.google.com/maps/search/?api=1&query=Chennai%2C%20Tamil%20Nadu%2C%20India",
      external: true,
    },
  ];

  return (
    <>
      <Navbar />

      <main className="contact-page">

        {/* HERO SECTION */}

        <section className="contact-hero">
          <div className="contact-hero-pattern"></div>
          <div className="contact-hero-orb contact-orb-one"></div>
          <div className="contact-hero-orb contact-orb-two"></div>

          <div className="contact-hero-container">

            <div className="contact-hero-content">

              <span className="contact-eyebrow">
                <Sparkles size={16} />
                LET'S CONNECT
              </span>

              <h1>
                We'd Love to
                <span> Hear From You.</span>
              </h1>

              <p>
                Great experiences begin with great conversations.
                Whether you have a question, need support, or want
                to partner with us, we're just a message away.
              </p>

              <div className="contact-hero-actions">
                <a href="#contact-details" className="contact-hero-button">
                  Get In Touch
                  <ArrowRight size={18} />
                </a>

                <a
                  href="mailto:support@loyallukkha.com"
                  className="contact-secondary-button"
                >
                  <MessageCircle size={18} />
                  Contact Support
                </a>
              </div>

              <div className="contact-hero-trust">
                <div className="contact-trust-avatars">
                  <span><Coffee size={16} /></span>
                  <span><Heart size={16} /></span>
                  <span><Star size={16} /></span>
                </div>

                <div>
                  <strong>We're always happy to help</strong>
                  <p>Your connection means everything to us.</p>
                </div>
              </div>

            </div>

            <div className="contact-hero-visual">

              <div className="contact-hero-circle"></div>

              <div className="contact-main-card">

                <div className="contact-card-top">
                  <div className="contact-card-brand">
                    <Coffee size={19} />
                    <span>LOYAL LUKKHA</span>
                  </div>

                  <span className="contact-card-status">
                    <span></span>
                    HERE TO HELP
                  </span>
                </div>

                <div className="contact-card-art">
                  <div className="contact-card-art-ring"></div>
                  <div className="contact-card-coffee">
                    <Coffee size={78} strokeWidth={1.4} />
                  </div>
                  <Sparkles className="contact-card-sparkle sparkle-one" size={25} />
                  <Star className="contact-card-sparkle sparkle-two" size={22} />
                </div>

                <h3>Let's Talk!</h3>

                <p>
                  Every question matters. Every connection counts.
                </p>

                <div className="contact-card-divider"></div>

                <div className="contact-card-bottom">
                  <span>
                    <ShieldCheck size={17} />
                    Friendly Assistance
                  </span>

                  <ArrowRight size={19} />
                </div>

              </div>

              <div className="contact-floating-card contact-float-top">
                <div className="contact-floating-icon">
                  <Mail size={19} />
                </div>

                <div>
                  <strong>Stay Connected</strong>
                  <span>We're one message away</span>
                </div>
              </div>

              <div className="contact-floating-card contact-float-bottom">
                <div className="contact-floating-icon">
                  <Headset size={19} />
                </div>

                <div>
                  <strong>Customer First</strong>
                  <span>Your satisfaction matters</span>
                </div>
              </div>

            </div>

          </div>

          <div className="contact-hero-bottom">
            <span>CONNECT</span>
            <span className="contact-bottom-line"></span>
            <span>COMMUNICATE</span>
            <span className="contact-bottom-line"></span>
            <span>GROW TOGETHER</span>
          </div>

        </section>

        {/* CONTACT INFORMATION */}

        <section
          className="contact-details-section"
          id="contact-details"
        >

          <div className="contact-section-heading">

            <span className="contact-section-tag">
              <MessageCircle size={15} />
              CONTACT INFORMATION
            </span>

            <h2>
              Let's Make a
              <span> Connection.</span>
            </h2>

            <p>
              Have something on your mind? Choose the best way
              to reach us. Our team is always glad to hear from you.
            </p>

          </div>

          <div className="contact-details-grid">

            {contactDetails.map((item) => (
              <a
                href={item.link}
                key={item.title}
                className="contact-detail-card"
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
              >

                <div className="contact-detail-top">
                  <div className="contact-detail-icon">
                    {item.icon}
                  </div>

                  <span>{item.number}</span>
                </div>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

                <strong className="contact-detail-value">
                  {item.value}
                </strong>

                <div className="contact-detail-action">
                  {item.action}
                  <ArrowRight size={18} />
                </div>

              </a>
            ))}

          </div>

          <div className="contact-availability">

            <div className="contact-availability-icon">
              <Clock size={24} />
            </div>

            <div className="contact-availability-content">
              <strong>We're Here When You Need Us</strong>
              <p>
                Send us an email anytime. Our team will get back
                to you as soon as possible.
              </p>
            </div>

            <a href="mailto:support@loyallukkha.com">
              Email Support
              <ArrowRight size={17} />
            </a>

          </div>

        </section>

        {/* PARTNERSHIP SECTION */}

        <section className="contact-partner-section">

          <div className="contact-partner-card">

            <div className="contact-partner-decoration partner-decoration-one"></div>
            <div className="contact-partner-decoration partner-decoration-two"></div>

            <div className="contact-partner-content">

              <span className="contact-partner-tag">
                <Sparkles size={15} />
                CAFE PARTNERSHIP
              </span>

              <h2>
                Own a Cafe?
                <span> Let's Grow Together.</span>
              </h2>

              <p>
                Bring your cafe into the Loyal LukKha family.
                Build stronger customer relationships, encourage
                repeat visits, and make every cup more rewarding.
              </p>

              <div className="contact-partner-benefits">

                <div>
                  <CheckCircle size={19} />
                  Easy onboarding assistance
                </div>

                <div>
                  <CheckCircle size={19} />
                  Better customer engagement
                </div>

                <div>
                  <CheckCircle size={19} />
                  Reward your loyal customers
                </div>

              </div>

              <a
                href="mailto:support@loyallukkha.com?subject=Cafe%20Partnership%20Enquiry"
                className="contact-partner-button"
              >
                <Send size={17} />
                Become a Partner
                <ArrowRight size={17} />
              </a>

            </div>

            <div className="contact-partner-visual">

              <div className="contact-partner-circle">

                <div className="contact-partner-inner-circle">
                  <Coffee size={83} strokeWidth={1.4} />
                </div>

                <div className="contact-partner-star partner-star-one">
                  <Star size={25} />
                </div>

                <div className="contact-partner-star partner-star-two">
                  <Sparkles size={24} />
                </div>

                <div className="contact-partner-star partner-star-three">
                  <Heart size={22} />
                </div>

              </div>

              <span className="contact-partner-caption">
                YOUR CAFE. YOUR CUSTOMERS. MORE REWARDS.
              </span>

            </div>

          </div>

        </section>

        {/* FINAL CTA */}

        <section className="contact-final-section">

          <div className="contact-final-decoration"></div>

          <div className="contact-final-content">

            <span>THANK YOU FOR BEING HERE</span>

            <h2>
              Let's Make Every
              <span> Connection Count.</span>
            </h2>

            <p>
              We're building a community where every cafe visit
              becomes a rewarding experience. We're glad you're
              part of the journey.
            </p>

            <a href="mailto:info@loyallukkha.com">
              Say Hello
              <ArrowRight size={19} />
            </a>

          </div>

        </section>

      </main>

      <Footer />
    </>
  );
}

export default Contact;
