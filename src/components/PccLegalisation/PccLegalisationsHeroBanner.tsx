import ServiceHero from "@/components/ServiceHero";

const content = {
  "eyebrow": "PCC Legalization Services",
  "title": "PCC Legalization & Apostille",
  "description": "EGS Group provides complete PCC legalization support for employment, immigration, and long-term visa requirements with PSK, MEA and embassy coordination.",
  "image": "/media/consultation.jpg",
  "imageAlt": "A document consultation between professionals",
  "features": [
    "PSK Coordination",
    "MEA Attestation",
    "Embassy Legalization",
    "Fast Processing"
  ],
  "primary": {
    "label": "Get PCC Legalization",
    "href": "/user/pcc-legalization"
  },
  "secondary": {
    "label": "Learn Process",
    "href": "#pcc-process"
  }
};

export default function PageHero() {
  return <ServiceHero {...content} />;
}
