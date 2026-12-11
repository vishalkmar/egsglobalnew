import ServiceHero from "@/components/ServiceHero";

const content = {
  "eyebrow": "About EGS Group",
  "title": "Your Trusted Partner for Global Travel & Documentation",
  "description": "We simplify visa processes, document attestation, and travel preparations with years of expertise and a client-first approach.",
  "image": "/media/team.jpg",
  "imageAlt": "Professionals collaborating in a modern office",
  "stats": [
    {
      "value": "10K+",
      "label": "Happy Clients"
    },
    {
      "value": "98%",
      "label": "Success Rate"
    },
    {
      "value": "24/7",
      "label": "Support"
    },
    {
      "value": "50+",
      "label": "Countries"
    }
  ]
};

export default function PageHero() {
  return <ServiceHero {...content} />;
}
