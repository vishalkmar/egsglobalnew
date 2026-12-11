import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Mail, Phone, ShieldCheck } from "lucide-react";

const slides = [
  { image: "/media/travel.jpg", title: "Visa Services", description: "Hassle-free processing", alt: "Traveller checking documents and a laptop at an airport" },
  { image: "/media/documents.jpg", title: "Document Attestation", description: "MEA & HRD certified", alt: "Professionals carefully reviewing and signing documents" },
  { image: "/media/arrival.jpg", title: "Travel Support", description: "Insurance & dummy tickets", alt: "Traveller arriving with a suitcase and passport" },
  { image: "/media/consultation.jpg", title: "Expert Consultation", description: "24/7 guidance available", alt: "A consultation to review documents" },
];

export default function HeroSection() {
  const [active, setActive] = useState(0);
  const slide = slides[active];
  return (
    <section className="home-hero">
      <div className="site-container home-hero__grid">
        <div className="home-hero__copy">
          <div className="site-eyebrow"><span /> EGS Group <span className="site-eyebrow__muted">Since 2015</span></div>
          <h1>India's 1st Smart Documentation <span>Apostille / Translation Services</span></h1>
          <p>We simplify your documentation and visa process with fast, reliable, and expert-assisted services. From form filling to document verification, our smart support system ensures a smooth and hassle-free experience for students, travelers, and professionals.</p>
          <div className="site-actions">
            <Link href="/user/dashboard" className="site-button">Start Your Journey <ArrowUpRight size={17} /></Link>
            <a href="#services" className="site-button site-button--outline">Explore Services <ArrowRight size={16} /></a>
          </div>
          <div className="home-hero__contact">
            <a href="mailto:info@evrenglobalsolutions.com"><Mail size={14} />info@evrenglobalsolutions.com</a>
            <a href="tel:+918199050506"><Phone size={14} />+91 8199050506, +91 8199050507</a>
          </div>
        </div>
        <div className="home-hero__visual">
          <div className="home-hero__photo">
            <img src={slide.image} alt={slide.alt} width="1200" height="800" fetchPriority="high" />
            <div className="home-hero__caption" aria-live="polite"><span>{String(active + 1).padStart(2, "0")} / 04</span><h2>{slide.title}</h2><p>{slide.description}</p></div>
            <div className="home-hero__controls"><button aria-label="Previous service" onClick={() => setActive((active + 3) % 4)}><ChevronLeft size={17} /></button><button aria-label="Next service" onClick={() => setActive((active + 1) % 4)}><ChevronRight size={17} /></button></div>
          </div>
          <div className="home-hero__trust"><span className="site-icon"><ShieldCheck size={22} /></span><div><span>Trusted by</span><strong>10k+ Clients</strong></div><div className="home-hero__dots">{slides.map((item, i) => <button key={item.title} aria-label={`Show ${item.title}`} aria-pressed={i === active} onClick={() => setActive(i)} />)}</div></div>
        </div>
      </div>
      <div className="site-container home-metrics">{[["98%", "Success Rate"], ["24/7", "Support"], ["50+", "Countries"]].map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>
    </section>
  );
}
