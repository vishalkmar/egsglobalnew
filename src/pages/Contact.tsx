import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ServiceHero from "@/components/ServiceHero";
import ContactFormSection from "@/components/ContactFormSection";

export default function Contact() {
  return <><Header /><main className="public-content">
    <ServiceHero eyebrow="Get in Touch" title="Let's Talk About Your Travel & Documentation Needs"
      description="Whether you need visa assistance, document attestation, or travel support — our experts are ready to guide you."
      image="/media/consultation.jpg" imageAlt="A personal consultation with a documentation specialist" />
    <ContactFormSection />
  </main><Footer /></>;
}
