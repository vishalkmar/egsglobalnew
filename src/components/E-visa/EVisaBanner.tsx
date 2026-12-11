import ServiceHero from "@/components/ServiceHero";

const content = {
  "eyebrow": "E-Visa & Travel Assistance",
  "title": "E-Visa & Travel Assistance",
  "description": [
    "Fast. Simple. Reliable.",
    "Apply online with expert guidance. We help you submit the right documents, avoid rejections, and track your application end-to-end."
  ],
  "image": "/media/travel.jpg",
  "imageAlt": "Traveller using a laptop with a passport",
  "features": [
    "Expert document review",
    "End-to-end tracking",
    "Avoid common rejections"
  ],
  "primary": {
    "label": "Apply for E-Visa",
    "href": "/contact"
  },
  "secondary": {
    "label": "Learn More",
    "href": "#evisa-countries"
  }
};

export default function PageHero() {
  return <ServiceHero {...content} />;
}
