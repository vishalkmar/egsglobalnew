import { ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";

type Props = {
  eyebrow: string;
  title: string;
  description: string | string[];
  image: string;
  imageAlt: string;
  features?: string[];
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  stats?: { value: string; label: string }[];
  children?: ReactNode;
};

export default function ServiceHero({ eyebrow, title, description, image, imageAlt, features = [], primary, secondary, stats, children }: Props) {
  return <section className="site-service-hero">
    <div className="site-container">
      <div className="site-breadcrumb"><Link href="/">Home</Link><span>/</span><span>{eyebrow}</span></div>
      <div className="site-service-hero__grid">
        <div className="site-service-hero__copy">
          <div className="site-eyebrow"><span />{eyebrow}</div>
          <h1>{title}</h1>
          {(Array.isArray(description) ? description : [description]).map(text => <p key={text}>{text}</p>)}
          {!!features.length && <ul className="site-hero-features">{features.map(feature => <li key={feature}><Check size={14} />{feature}</li>)}</ul>}
          {(primary || secondary) && <div className="site-actions">
            {primary && <Link href={primary.href} className="site-button">{primary.label}<ArrowUpRight size={16} /></Link>}
            {secondary && <a href={secondary.href} className="site-button site-button--outline">{secondary.label}<ArrowRight size={16} /></a>}
          </div>}
          {children}
        </div>
        <div className="site-service-hero__image"><img src={image} alt={imageAlt} width="1200" height="800" fetchPriority="high" /></div>
      </div>
      {stats && <div className="site-hero-stats">{stats.map(stat => <div key={stat.label}><strong>{stat.value}</strong><span>{stat.label}</span></div>)}</div>}
    </div>
  </section>;
}
