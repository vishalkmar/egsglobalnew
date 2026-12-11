import ServiceHero from "@/components/ServiceHero";

const content = {
  "eyebrow": "EGS Group Visa Desk",
  "title": "Apply for Sticker Visa",
  "description": [
    "A Sticker Visa is an embassy-issued visa stamped on your passport after approval. It typically requires correct documentation, appointment scheduling, and passport submission.",
    "With EGS, you share your details once and our team handles document verification, formatting checks, submission guidance, and follow-ups as per destination requirements."
  ],
  "image": "/media/travel.jpg",
  "imageAlt": "Traveller preparing a passport and travel documents",
  "stats": [
    {
      "value": "2–7 Working Days",
      "label": "Processing"
    },
    {
      "value": "Document-first Review",
      "label": "Accuracy"
    },
    {
      "value": "Dedicated Assistance",
      "label": "Support"
    }
  ]
};

export default function PageHero() {
  return <ServiceHero {...content}><p className="site-hero-note">Share your requirements and our team will guide you through the next steps.</p></ServiceHero>;
}
