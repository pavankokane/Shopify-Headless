import React, { useState, useEffect } from 'react';
import { Star, CheckCircle2, ChevronLeft, ChevronRight, Quote } from 'lucide-react';

const TESTIMONIALS = [
  {
    id: 1,
    name: "Rahul Sharma",
    role: "Verified Buyer • Delhi",
    item: "Purchased Torrido Men's Thermal Set",
    comment: "The fabric of Torrido thermals is unbelievably soft and warm. Best purchase for North Indian winters!",
    rating: 5,
    date: "2 days ago"
  },
  {
    id: 2,
    name: "Priya Patel",
    role: "Verified Buyer • Ahmedabad",
    item: "Purchased Rupa Colors Soft Cotton Set",
    comment: "Super fast shipping and top quality super-combed cotton. Fits perfectly and stays soft after multiple washes.",
    rating: 5,
    date: "4 days ago"
  },
  {
    id: 3,
    name: "Vikram Malhotra",
    role: "Verified Buyer • Chandigarh",
    item: "Purchased Macroman Premium Vest",
    comment: "Rupa Macroman series has awesome fitting and stitch quality. Elastic stays firm and comfortable all day.",
    rating: 5,
    date: "1 week ago"
  },
  {
    id: 4,
    name: "Ananya Deshmukh",
    role: "Verified Buyer • Mumbai",
    item: "Purchased Softline Thermal Top",
    comment: "Lightweight yet extremely warm thermal wear. Looks sleek under formal winter outfits without adding bulk.",
    rating: 5,
    date: "1 week ago"
  },
  {
    id: 5,
    name: "Suresh Roy",
    role: "Verified Buyer • Kolkata",
    item: "Purchased Frontline Cotton Briefs Pack",
    comment: "Clean packaging, 100% authentic Rupa products. Delivery reached in 3 days. Extremely satisfied!",
    rating: 5,
    date: "2 weeks ago"
  },
  {
    id: 6,
    name: "Karan Johar",
    role: "Verified Buyer • Bengaluru",
    item: "Purchased Jon Heavyweight Winter Wear",
    comment: "Excellent warmth retention and sweat-absorbing fabric. Outstanding value for money!",
    rating: 5,
    date: "2 weeks ago"
  }
];

export default function ReviewsSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [visibleCount, setVisibleCount] = useState(3);

  // Dynamically update visible cards based on screen width (Desktop: 3, Tablet: 2, Mobile: 1)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setVisibleCount(1);
      } else if (window.innerWidth < 1024) {
        setVisibleCount(2);
      } else {
        setVisibleCount(3);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const maxIndex = Math.max(0, TESTIMONIALS.length - visibleCount);

  // Keep currentIndex in valid bounds if visibleCount changes
  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [visibleCount, maxIndex, currentIndex]);

  // Autoplay Slider Timer
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused, maxIndex]);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  return (
    <div 
      className="bg-gradient-to-b from-white to-gray-50/80 rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-sm relative group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 pb-6 border-b border-gray-200/60">
        <div>
          <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-800 px-3.5 py-1.5 rounded-full text-xs font-bold border border-amber-200/80 mb-2">
            <div className="flex text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
              ))}
            </div>
            <span>Rated 4.9/5 by 12,400+ Buyers</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-gray-900 tracking-tight">
            What Our Buyers Say
          </h2>
        </div>

        {/* Prev / Next Slider Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={prevSlide}
            aria-label="Previous Reviews"
            className="w-10 h-10 rounded-full bg-white border border-gray-200 text-gray-700 hover:bg-brand-600 hover:text-white hover:border-brand-600 shadow-sm flex items-center justify-center transition-all transform hover:scale-105 active:scale-95"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextSlide}
            aria-label="Next Reviews"
            className="w-10 h-10 rounded-full bg-white border border-gray-200 text-gray-700 hover:bg-brand-600 hover:text-white hover:border-brand-600 shadow-sm flex items-center justify-center transition-all transform hover:scale-105 active:scale-95"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Reviews Cards Window */}
      <div className="overflow-hidden -mx-3 py-1">
        <div 
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentIndex * (100 / visibleCount)}%)` }}
        >
          {TESTIMONIALS.map((t) => (
            <div 
              key={t.id} 
              className="px-3 flex-shrink-0"
              style={{ width: `${100 / visibleCount}%` }}
            >
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4 h-full">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex text-amber-400">
                      {[...Array(t.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 stroke-amber-400" />
                      ))}
                    </div>
                    <span className="text-[11px] text-gray-400 font-medium">{t.date}</span>
                  </div>
                  
                  <p className="text-gray-700 text-sm leading-relaxed relative">
                    <Quote className="w-4 h-4 text-brand-200 inline-block mr-1 -mt-1" />
                    "{t.comment}"
                  </p>

                  <span className="inline-block bg-brand-50 text-brand-700 text-[10px] font-bold px-2.5 py-1 rounded-md border border-brand-100">
                    {t.item}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                      {t.name}
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    </h4>
                    <span className="text-[11px] text-gray-400">{t.role}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pagination Dots */}
      <div className="flex items-center justify-center gap-2 mt-8">
        {[...Array(maxIndex + 1)].map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            aria-label={`Go to review slide ${idx + 1}`}
            className={`transition-all rounded-full ${
              currentIndex === idx 
                ? "w-6 h-2 bg-brand-600" 
                : "w-2 h-2 bg-gray-300 hover:bg-gray-400"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
