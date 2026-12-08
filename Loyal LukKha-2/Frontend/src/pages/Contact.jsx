import { useState } from "react";
import { ArrowRight, CheckCircle, Headset, Mail, MapPin, Phone, Send } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageHero from "../components/PageHero";

const details = [
  { icon: Mail, title: "General Enquiries", text: "Questions about Loyal LukKha?", value: "info@loyallukkha.com", link: "mailto:info@loyallukkha.com" },
  { icon: Phone, title: "Call Us", text: "Talk to our friendly team.", value: "+91 98765 43210", link: "tel:+919876543210" },
  { icon: Headset, title: "Customer Support", text: "Help with your account.", value: "support@loyallukkha.com", link: "mailto:support@loyallukkha.com" },
  { icon: MapPin, title: "Location", text: "Where we are based.", value: "Chennai, Tamil Nadu, India", link: "https://www.google.com/maps/search/?api=1&query=Chennai%2C%20Tamil%20Nadu%2C%20India" },
];

const topics = ["General enquiry", "Customer support", "Cafe partnership"];

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", topic: topics[0], message: "" });
  const [sent, setSent] = useState(false);

  const change = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setSent(false);
  };

  // No server yet: open the visitor's email app with the message filled in.
  const submit = (e) => {
    e.preventDefault();
    const to = form.topic === "Customer support" ? "support@loyallukkha.com" : "info@loyallukkha.com";
    const subject = encodeURIComponent(`${form.topic} from ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\nFrom: ${form.name}\nEmail: ${form.email}`);
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <>
      <Navbar />
      <main>
        <PageHero
          art="contact"
          chip="We are always listening"
          title="We're Just a"
          accent="Message Away"
          text="Questions, feedback or a partnership idea? We would love to hear from you."
        />

        <section className="section section-pull">
          <div className="container contact-grid">
            <div className="contact-cards">
              {details.map((d) => {
                const Icon = d.icon;
                return (
                  <a className="contact-card" key={d.title} href={d.link} target={d.link.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                    <span className="ic"><Icon size={24} /></span>
                    <div>
                      <h3>{d.title}</h3>
                      <p>{d.text}</p>
                      <strong>{d.value}</strong>
                    </div>
                    <ArrowRight size={18} className="contact-arrow" />
                  </a>
                );
              })}
            </div>

            <form className="contact-form" onSubmit={submit}>
              <h2>Let&apos;s Talk!</h2>
              <p>Fill in the form and your email app will open with your message ready to send.</p>

              <div className="field">
                <label htmlFor="c-name">Your name</label>
                <div className="input"><input id="c-name" name="name" value={form.name} onChange={change} placeholder="Enter your name" required /></div>
              </div>
              <div className="field">
                <label htmlFor="c-email">Email address</label>
                <div className="input"><input id="c-email" name="email" type="email" value={form.email} onChange={change} placeholder="you@example.com" required /></div>
              </div>
              <div className="field">
                <label htmlFor="c-topic">Topic</label>
                <div className="input">
                  <select id="c-topic" name="topic" value={form.topic} onChange={change}>
                    {topics.map((t) => (<option key={t}>{t}</option>))}
                  </select>
                </div>
              </div>
              <div className="field">
                <label htmlFor="c-msg">Message</label>
                <div className="input"><textarea id="c-msg" name="message" value={form.message} onChange={change} placeholder="How can we help?" required /></div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg">
                Send Message <Send size={18} />
              </button>
              {sent && (
                <p className="alert alert-ok" role="status">
                  <CheckCircle size={18} /> Your email app should now be open. Press send to deliver your message.
                </p>
              )}
            </form>
          </div>
        </section>

        <section className="container">
          <div className="cta-band">
            <div>
              <h2>Every great connection starts here.</h2>
              <p>Interested in bringing Loyal LukKha to your cafe? Tell us about it.</p>
            </div>
            <div className="cta-actions">
              <a className="btn btn-primary btn-lg" href="mailto:support@loyallukkha.com?subject=Cafe%20Partnership%20Enquiry">
                Partner with us <ArrowRight size={20} />
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default Contact;
