import ServiceHero from "@/components/ServiceHero";

const content = {
  "eyebrow": "MEA Attestation Services",
  "title": "Ministry of External Affairs – MEA Attestation",
  "description": "EGS Group provides end-to-end support for MEA attestation of personal, educational and commercial documents. From authentication to MEA stamping and safe delivery, we manage the entire process.",
  "image": "/media/documents.jpg",
  "imageAlt": "Document review and signing at an office",
  "features": [
    "Document Authentication",
    "MEA Stamping",
    "Fast Processing",
    "Worldwide Acceptance"
  ],
  "primary": {
    "label": "Get MEA Attestation",
    "href": "/user/mea-attestation"
  },
  "secondary": {
    "label": "Learn Process",
    "href": "#mea-process"
  }
};

export default function PageHero() {
  return <ServiceHero {...content} />;
}
