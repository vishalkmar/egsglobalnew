import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
type CountryServiceConfig = {
  name: string;
  flag: string;
  heroImage: string;
  tagline: string;
  description: string;
  services: string[];
};

const NATIONALITIES = ["India", "Nepal", "Bangladesh"];

const countries: CountryServiceConfig[] = [
  {
    name: "North Macedonia",
    flag: "🇲🇰",
    heroImage: "/northmesodonia.jpg",
    tagline: "Rising study and work destination in the Balkans.",
    description:
      "Assistance for North Macedonia visa appointments and document submissions for students, workers and family visitors.",
    services: ["PCC Legalisation", "Appointment Submission"],
  },
  {
    name: "Romania",
    flag: "🇷🇴",
    heroImage: "/romania.jpg",
    tagline: "Historic cities, universities and industrial hubs.",
    description:
      "Dedicated appointment booking and file submission support for Romania visas across major categories.",
    services: ["Appointment Submission"],
  },
  {
    name: "Serbia",
    flag: "🇷🇸",
    heroImage: "/serbia.jpg",
    tagline: "Popular for studies, work permits and tourism.",
    description:
      "End-to-end help for Serbia visa appointments, PCC legalisation and file submission for long and short stays.",
    services: ["PCC Legalisation", "Appointment Submission"],
  },
  {
    name: "Italy",
    flag: "🇮🇹",
    heroImage: "/media/stock-532263.jpg",
    tagline: "Top destination for tourism, study and skilled jobs.",
    description:
      "Guidance on Italy visa requirements, PCC legalisation and appointment handling for applicants from India and neighbouring countries.",
    services: ["PCC Legalisation", "Appointment Submission"],
  },
  {
    name: "Croatia",
    flag: "🇭🇷",
    heroImage: "/cortia.jpg",
    tagline: "Schengen coastline with growing job and study options.",
    description:
      "Support for Croatia visa appointments, document checks and PCC legalisation for tourism, work and study plans.",
    services: ["PCC Legalisation", "Appointment Submission"],
  },
];


export default function CountriesSection() {
 return <section className="site-section site-section--soft"><div className="site-container">
   <div className="site-section-heading"><div className="site-eyebrow">Global Reach</div><h2>Countries We Serve</h2><p>Visa appointment handling, PCC legalisation and documentation support for key European destinations, tailored for South Asian applicants.</p></div>
   <div className="site-card-grid">{countries.map(country => <article key={country.name} className="site-service-card site-country-card">
     <img src={country.heroImage} alt={country.name} loading="lazy" width="800" height="500" />
     <div className="site-service-card__body"><h3>{country.name}</h3><p className="country-tagline">{country.tagline}</p><p>{country.description}</p>
       <div className="site-country-meta"><div><h4>Services</h4><ul>{country.services.map(service => <li key={service}>{service}</li>)}</ul></div><div><h4>Nationalities</h4><ul>{NATIONALITIES.map(n => <li key={n}>{n}</li>)}</ul></div></div>
       <Link href="/Assistance-in-Sumission" className="site-text-link">Learn More <ArrowUpRight size={15} /></Link>
     </div>
   </article>)}</div>
 </div></section>;
}
