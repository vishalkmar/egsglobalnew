import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroCarousel from "@/components/HeroCarousel";
import WhyChooseUs from "@/components/WhyChooseUs";
import CountriesSection from "@/components/CountriesSection";
import ServicesSection from "@/components/ServicesSection";
import ContactFormSection from "@/components/ContactFormSection";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <HeroCarousel />
        <WhyChooseUs />
        <CountriesSection />
        <ServicesSection />
        <ContactFormSection
          compact
          title="Let us plan the right service for you"
          description="Send us an enquiry right from here. For visa, attestation, insurance or document courier support, our team will get in touch with you shortly."
        />
      </main>
      <Footer />
    </div>
  );
}
