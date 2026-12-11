import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ServiceHero from "@/components/ServiceHero";
import MeetGreetServices from "@/components/meetandgreet/MeetandGreetServices";
import HowItWorks from "@/components/meetandgreet/HowItWork";
import WhoItsFor from "@/components/meetandgreet/WhoIsItFor";

export default function MeetGreet() {
  return <><Header /><main className="public-content">
    <ServiceHero eyebrow="Premium Service" title="Premium Guest Handling Service"
      description={[
        "Personalized facilitation for stress-free travel experiences",
        "Travel with comfort and confidence through our premium meet & greet services. EGS Group arranges professional airport pick-up and drop-off solutions, as well as hotel-to-VFS return transfers for visa appointments. From arrival assistance to secure, punctual transport, our services are designed to make your travel experience seamless, stress-free, and personalized."
      ]}
      image="/media/arrival.jpg" imageAlt="Travelers arriving at the airport"
      features={["24/7 Availability", "Professional Staff", "Luxury Transport", "Airport to Anywhere", "Dedicated Support", "100% Reliable"]}
      primary={{ label: "Enquire Now", href: "/contact" }} secondary={{ label: "View Services", href: "#meet-services" }}
      stats={[{ value: "500+", label: "Happy Clients" }, { value: "15 min", label: "Response Time" }]}>
      <div className="site-hero-note">Trusted by 2,000+ travelers</div>
    </ServiceHero>
    <MeetGreetServices /><HowItWorks /><WhoItsFor />
  </main><Footer /></>;
}
