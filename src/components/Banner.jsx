import React, { useState, useEffect } from "react";
import { Link } from "react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";

const SLIDES = [
  {
    id: "torrido",
    link: "collections/torrido",
    alt: "Rupa Torrido Thermals",
    mobileImg: "https://rupa-corporate.myshopify.com/cdn/shop/files/TORRIDO_42d04118-a1db-4b6d-aa22-e4971b80cf86.jpg?v=1732100078",
    desktopImg: "https://rupa-corporate.myshopify.com/cdn/shop/files/RUPA-TORRIDO.jpg?v=1732100055"
  },
  {
    id: "colors",
    link: "collections/colors",
    alt: "Live Colors Collection",
    mobileImg: "https://rupa-corporate.myshopify.com/cdn/shop/files/LIVE-COLORS_1108a529-6fe3-41ee-9bb7-b9e08803a930.jpg?v=1732099419",
    desktopImg: "https://rupa-corporate.myshopify.com/cdn/shop/files/LIVE-COLORS.jpg?v=1732099370"
  },
  {
    id: "jon",
    link: "collections/jon",
    alt: "Jon Thermal Premium Collection",
    mobileImg: "https://rupa-corporate.myshopify.com/cdn/shop/files/JON-THERMAL-RKjpg_631a20d5-de53-4625-88b6-3fffe5d4cb6f.jpg?v=1732099317",
    desktopImg: "https://rupa-corporate.myshopify.com/cdn/shop/files/JON-THERMAL-RK.jpg?v=1732099849"
  }
];

export default function Banner() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-play timer (changes slide every 5 seconds)
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isPaused]);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % SLIDES.length);
  };

  return (
    <div 
      className="relative w-full overflow-hidden group bg-gray-900 shadow-md"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Slides Container */}
      <div 
        className="flex transition-transform duration-700 ease-out w-full"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {SLIDES.map((slide) => (
          <div key={slide.id} className="w-full flex-shrink-0">
            <Link to={slide.link} className="block w-full">
              <picture>
                <source media="(max-width: 640px)" srcSet={slide.mobileImg} />
                <img
                  src={slide.desktopImg}
                  alt={slide.alt}
                  className="w-full h-auto object-cover max-h-[640px] transition-transform duration-500 hover:scale-[1.01]"
                  loading="eager"
                  width="1366"
                  height="604"
                />
              </picture>
            </Link>
          </div>
        ))}
      </div>

      {/* Prev Arrow */}
      <button
        onClick={prevSlide}
        aria-label="Previous Slide"
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-gray-900 shadow-xl flex items-center justify-center transition-all opacity-80 group-hover:opacity-100 transform hover:scale-110 active:scale-95 z-20 border border-gray-100"
      >
        <ChevronLeft className="w-6 h-6 text-gray-900 stroke-[2.5]" />
      </button>

      {/* Next Arrow */}
      <button
        onClick={nextSlide}
        aria-label="Next Slide"
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-gray-900 shadow-xl flex items-center justify-center transition-all opacity-80 group-hover:opacity-100 transform hover:scale-110 active:scale-95 z-20 border border-gray-100"
      >
        <ChevronRight className="w-6 h-6 text-gray-900 stroke-[2.5]" />
      </button>

      {/* Pagination Dot Indicators */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20 bg-black/30 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20">
        {SLIDES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`transition-all rounded-full ${
              currentIndex === idx 
                ? "w-7 h-2.5 bg-brand-500 shadow-md" 
                : "w-2.5 h-2.5 bg-white/60 hover:bg-white"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
