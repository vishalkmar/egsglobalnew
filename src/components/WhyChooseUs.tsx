import { Award, Clock, Target, Heart, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
const reasons = [
  {
    icon: Award,
    title: "Professional Expertise",
    description: "A team well-versed with embassy protocols, legal formalities and international travel standards.",
  },
  {
    icon: Clock,
    title: "Seamless Processes",
    description: "Streamlined services designed to save you time, reduce stress and increase approval success rates.",
  },
  {
    icon: Target,
    title: "Global Reach",
    description: "Tailored solutions for Indian, Nepalese and Bangladeshi residents, covering multiple destinations worldwide.",
  },
  {
    icon: Heart,
    title: "Trusted Support",
    description: "Reliable, compliant and customer-focused services that you can count on.",
  },
];

export default function WhyChooseUs() {
 return <section className="site-section"><div className="site-container">
   <div className="site-section-heading"><div className="site-eyebrow">WHY EGS</div><h2>Why Choose EGS Group?</h2><p>Your trusted partner for global travel &amp; documentation services</p></div>
   <div className="site-about-grid">
     <img className="site-about-image" src="/media/team.jpg" alt="Professionals collaborating during a consultation" width="1200" height="900" loading="lazy" />
     <div className="site-about-copy"><h3>Your Gateway to <span>Effortless Travel</span></h3>
       <p>At EGS Group, we go beyond being just a service provider—we are your trusted partner in simplifying global travel and documentation requirements. With years of expertise, a dedicated team of professionals, and a client-first approach, we ensure every service is delivered with accuracy, transparency, and efficiency.</p>
       <p>We understand that visa processes, document authentication, and travel preparations can often feel overwhelming. That's why we have built end-to-end solutions under one roof—ranging from visa assistance and document legalization to travel insurance, airport facilitation, and accommodation support.</p>
       <Link href="/about" className="site-text-link">Learn More About Us <ArrowUpRight size={16} /></Link>
     </div>
   </div>
   <div className="site-reasons">{reasons.map(reason => <article key={reason.title}><span className="site-icon"><reason.icon size={21} /></span><h3>{reason.title}</h3><p>{reason.description}</p></article>)}</div>
 </div></section>;
}
