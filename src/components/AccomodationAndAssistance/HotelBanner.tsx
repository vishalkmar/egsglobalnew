import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, ArrowRight, MapPin, Star, Shield, Clock, Heart } from "lucide-react";
const hotels = [
  {
    id: 1,
    name: "The Leela Palace",
    location: "Chanakyapuri, New Delhi",
    price: "₹25,000/night",
    rating: 4.9,
    reviews: 2145,
    image: "/media/stock-258154.jpg",
    tagline: "Luxury Redefined in the Heart of Delhi"
  },
  {
    id: 2,
    name: "The Oberoi",
    location: "Connaught Place, New Delhi",
    price: "₹22,000/night",
    rating: 4.8,
    reviews: 1876,
    image: "/media/stock-189296.jpg",
    tagline: "Iconic Luxury Overlooking Delhi Golf Course"
  },
  {
    id: 3,
    name: "Taj Mahal Hotel",
    location: "Lutyens' Delhi, New Delhi",
    price: "₹20,000/night",
    rating: 4.7,
    reviews: 2341,
    image: "/media/stock-271624.jpg",
    tagline: "Heritage Charm with Modern Luxury"
  },
  {
    id: 4,
    name: "Andaz Delhi",
    location: "Aerocity, New Delhi",
    price: "₹15,000/night",
    rating: 4.6,
    reviews: 1567,
    image: "/media/stock-1648771.jpg",
    tagline: "Contemporary Design Near Airport"
  }
];

export default function HotelBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const hotel = hotels[currentIndex];
  return <section className="site-service-hero hotel-hero"><div className="site-container">
    <div className="site-breadcrumb"><Link href="/">Home</Link><span>/</span><span>Accommodation</span></div>
    <div className="site-service-hero__grid">
      <div className="site-service-hero__copy">
        <div className="site-eyebrow"><span />Premium Stays in Delhi</div>
        <h1>{hotel.name}</h1><p>{hotel.tagline}</p>
        <div className="hotel-meta"><span><MapPin size={15} />{hotel.location}</span><span><Star size={15} />{hotel.rating} ({hotel.reviews} reviews)</span></div>
        <div className="hotel-price"><strong>{hotel.price}</strong><span> + taxes</span></div>
        <div className="site-actions"><Link href="/contact" className="site-button">Book Now<ArrowRight size={16} /></Link><a href="#accommodation-details" className="site-button site-button--outline">View Details</a></div>
        <ul className="hotel-features"><li><Shield size={15} />Safe &amp; Secure</li><li><Clock size={15} />24/7 Support</li><li><Heart size={15} />Best Price Guarantee</li></ul>
        <div className="hotel-controls"><button aria-label="Previous hotel" onClick={() => setCurrentIndex((currentIndex + hotels.length - 1) % hotels.length)}><ArrowLeft size={17} /></button><span aria-live="polite">{String(currentIndex + 1).padStart(2, '0')} / {String(hotels.length).padStart(2, '0')}</span><button aria-label="Next hotel" onClick={() => setCurrentIndex((currentIndex + 1) % hotels.length)}><ArrowRight size={17} /></button></div>
      </div>
      <figure><div className="site-service-hero__image"><img src={hotel.image} alt="Representative hotel accommodation" /></div><figcaption className="site-hero-note">Representative accommodation imagery</figcaption></figure>
    </div>
  </div></section>;
}
