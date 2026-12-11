import ServiceHero from "@/components/ServiceHero";

const content = {
  "eyebrow": "Translation Services",
  "title": "Certified Translation Services",
  "description": "EGS Group offers accurate and certified translation services for legal, immigration, academic, and official documents, accepted by embassies, government authorities, and international institutions worldwide.",
  "image": "/media/translation.jpg",
  "imageAlt": "Collaborative review of written documents",
  "features": [
    "Embassy Approved",
    "100+ Languages",
    "Certified Translators",
    "Fast Turnaround"
  ],
  "primary": {
    "label": "Get Translation Quote",
    "href": "/user/translation"
  },
  "secondary": {
    "label": "View Services",
    "href": "#translation-services"
  }
};

export default function PageHero() {
  return <ServiceHero {...content} />;
}
