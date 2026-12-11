import { ArrowRight, BadgeCheck, ClipboardList, Plane, ShieldCheck, Stamp } from "lucide-react";
import { Link } from "wouter";
import { USER_SERVICES, type UserService } from "../userServices";
import "../service-ui.css";

export function ServiceIllustration({ service }: { service: UserService }) {
  const Icon = service.key === "mea" ? ClipboardList : service.icon;
  const Badge = service.key === "mea" ? ShieldCheck : service.key === "pcc" ? Stamp : service.key === "insurance" ? Plane : BadgeCheck;
  return (
    <span className="service-illustration" aria-hidden="true">
      <span className="service-illustration__halo" />
      <span className="service-illustration__sheet"><Icon strokeWidth={1.7} /></span>
      {["mea", "pcc", "hrd", "insurance"].includes(service.key) && (
        <span className="service-illustration__badge"><Badge strokeWidth={2} /></span>
      )}
    </span>
  );
}

export default function ServiceCards() {
  return (
    <nav aria-label="Services" className="service-cards">
      {USER_SERVICES.map((service) => (
        <Link key={service.key} id={`service-card-${service.key}`} href={service.to}
          className="service-card" data-service={service.key} aria-haspopup="dialog">
          <ServiceIllustration service={service} />
          <span className="service-card__content">
            <span className="service-card__title">{service.label}</span>
            <span className="service-card__subtitle">{service.subtitle}</span>
          </span>
          <span className="service-card__arrow" aria-hidden="true"><ArrowRight size={18} /></span>
        </Link>
      ))}
    </nav>
  );
}
