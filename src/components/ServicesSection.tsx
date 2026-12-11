import { Link } from "wouter";
import { Building2, Stamp, Shield, Handshake, Hotel, Briefcase, ArrowUpRight } from "lucide-react";

const services = [
  {
    image: "/media/consultation.jpg",
    title: "Embassy & Consular Services",
    description: "Complete embassy legalization and document authentication services for international use.",
    icon: Building2,
    path: "/Assistance-in-Sumission",
  },
  {
    image: "/media/documents.jpg",
    title: "Attestation & Apostille",
    description: "Professional attestation and apostille services for educational and official documents.",
    icon: Stamp,
    path: "/MEA-Attention",
  },
  {
    image: "/media/airport.jpg",
    title: "Insurance & Dummy Ticket",
    description: "Travel insurance and flight reservation services for visa applications.",
    icon: Shield,
    path: "/insurance-dummy-ticket",
  },
  {
    image: "/media/arrival.jpg",
    title: "Meet & Greet Services",
    description: "Airport assistance and personalized meet & greet services for smooth arrivals.",
    icon: Handshake,
    path: "/meet-greet",
  },
  {
    image: "/media/hotel.jpg",
    title: "Accommodation Assistance",
    description: "Help with booking accommodations and personal assistance throughout your journey.",
    icon: Hotel,
    path: "/accommodation-assistant",
  },
  {
    image: "/media/travel.jpg",
    title: "Visa Services",
    description: "Comprehensive visa processing including normal visas and e-visa services.",
    icon: Briefcase,
    path: "/visa/sticker-visa",
  },
];

export default function ServicesSection() {
  return <section id="services" className="site-section site-section--soft">
    <div className="site-container">
      <div className="site-section-heading"><div className="site-eyebrow">OUR EXPERTISE</div><h2>Services We Provide</h2><p>EGS Group provides seamless global travel and documentation support, offering visas, legalization, insurance, airport assistance, and accommodation with expert, reliable service.</p></div>
      <div className="site-card-grid">{services.map(service => {
        const Icon = service.icon;
        return <article className="site-service-card" key={service.title}>
          <img src={service.image} alt={service.title} width="1200" height="800" loading="lazy" />
          <div className="site-service-card__body"><div className="site-service-card__heading"><span className="site-icon"><Icon size={18} /></span><h3>{service.title}</h3></div><p>{service.description}</p><Link href={service.path} className="site-text-link">Learn More <ArrowUpRight size={15} /></Link></div>
        </article>;
      })}</div>
    </div>
  </section>;
}
