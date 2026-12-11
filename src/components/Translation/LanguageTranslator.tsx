import { useState } from "react";

export default function TranslationImageSlider() {
  const [position, setPosition] = useState(50);
  return <section className="translation-preview bg-white">
    <div className="site-container">
      <div className="site-section-heading"><h2>The Most Accurate Translation</h2><p>Available <strong>At Your Fingertips</strong> easily</p></div>
      <div className="translation-comparison">
        <img src="/translation/ttwo.jpg" alt="Translated language" />
        <img src="/translation/tone.jpg" alt="Original English" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }} />
        <div className="translation-comparison__divider" style={{left: `${position}%`}} aria-hidden="true" />
        <span className="translation-comparison__before">Before</span><span className="translation-comparison__after">After</span>
      </div>
      <input className="translation-range" type="range" min="0" max="100" value={position} onChange={event => setPosition(Number(event.target.value))} aria-label="Compare English and translated document" />
      <p className="text-sm text-slate-500 text-center mt-3">Swipe the slider above to switch between English and the translated language.</p>
    </div>
  </section>;
}
