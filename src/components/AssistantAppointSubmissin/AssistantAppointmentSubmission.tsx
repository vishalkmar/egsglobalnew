import ServiceHero from "@/components/ServiceHero";

const content = {
  "eyebrow": "Visa Support Services",
  "title": "Assistance in Appointment & Submission",
  "description": "EGS Group helps you with visa appointment bookings and document submission for European Countries. Share your preferred submission date, country and visa type, and our team will coordinate the next steps with you.",
  "image": "/media/consultation.jpg",
  "imageAlt": "Consultant checking application documents",
  "features": [
    "Appointment booking support for selected embassies",
    "Guided document submission for work, business and tourist visas",
    "Dedicated assistance for applicants from India, Nepal and Bangladesh"
  ],
  "primary": {
    "label": "Enquire Now",
    "href": "/contact"
  },
  "secondary": {
    "label": "Learn Process",
    "href": "#appointment-process"
  },
  "stats": [
    {
      "value": "30+",
      "label": "Daily Appointments"
    },
    {
      "value": "98%",
      "label": "Success Rate"
    },
    {
      "value": "24/7",
      "label": "Support Available"
    },
    {
      "value": "10K+",
      "label": "Happy Clients"
    }
  ]
};

export default function PageHero() {
  return <ServiceHero {...content}><p className="site-hero-note">Countries We Serve: North Macedonia, Romania, Serbia, Italy, Croatia. Work Visa · Business Visa · Tourist Visa. Trusted by 10,000+ travelers</p></ServiceHero>;
}
