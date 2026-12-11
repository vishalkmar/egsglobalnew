import ServiceHero from "@/components/ServiceHero";

const content = {
  "eyebrow": "HRD Attestation by EGS Group",
  "title": "Seamless HRD Attestation for Students & Professionals",
  "description": "Get your educational documents attested by State HRD authorities for overseas education, employment, and visa purposes. Fast, reliable & government-approved.",
  "image": "/media/documents.jpg",
  "imageAlt": "Educational paperwork being reviewed",
  "features": [
    "Govt. Approved",
    "Fast Processing",
    "100% Genuine",
    "10K+ Happy Clients"
  ],
  "primary": {
    "label": "Get HRD Attestation",
    "href": "/user/hrd-attestation"
  },
  "secondary": {
    "label": "Learn Process",
    "href": "#hrd-process"
  },
  "stats": [
    {
      "value": "10,000+",
      "label": "Students Served"
    },
    {
      "value": "5,000+",
      "label": "Professionals"
    },
    {
      "value": "50+",
      "label": "Countries"
    },
    {
      "value": "5-7 Days",
      "label": "Processing Time"
    }
  ]
};

export default function PageHero() {
  return <ServiceHero {...content}><p className="site-hero-note">ISO Certified · MEA Recognized · Data Protected · Trusted by 15,000+ customers</p></ServiceHero>;
}
