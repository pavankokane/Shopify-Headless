import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { getFeaturedProducts, getCollections } from '../lib/shopify';
import ProductCard from '../components/ProductCard';
import CollectionCard from '../components/CollectionCard';
import Banner from '../components/Banner';
import ReviewsSlider from '../components/ReviewsSlider';
import { Truck, ShieldCheck, RefreshCw, Award, ArrowRight, Sparkles, Star, ChevronDown, ChevronUp, Instagram, Lock, Headphones } from 'lucide-react';

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [productsData, collectionsData] = await Promise.all([
          getFeaturedProducts(),
          getCollections()
        ]);
        setFeaturedProducts(productsData);
        setCollections(collectionsData.slice(0, 4));
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load products. Please try again later.');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const faqs = [
    {
      q: "How do I choose the right size for Rupa innerwear?",
      a: "Our sizing strictly follows standard Indian measurements. Please refer to the size chart on each product page or order your regular waist/chest size in inches."
    },
    {
      q: "Is Cash on Delivery (COD) available?",
      a: "Yes! COD is available on all pin codes across India. You can also pay online via UPI, Cards, or NetBanking during checkout."
    },
    {
      q: "What is the return and exchange policy?",
      a: "We offer a 7-day easy exchange policy for unused items with original tags and packaging intact."
    },
    {
      q: "How long does express shipping take?",
      a: "Orders are processed within 24 hours. Delivery typically takes 2-4 business days for metro cities and 3-5 days for other regions."
    }
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-brand-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-red-600 mb-4">Oops!</h2>
        <p className="text-gray-700">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-20 pb-16 animate-fade-in">
      {/* Hero section */}
      <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto 2xl:max-w-full 2xl:px-[5%] pt-4">
        <div className="rounded-3xl overflow-hidden shadow-2xl relative z-0 border border-gray-100/80 bg-gray-900">
          <Banner />
        </div>
      </div>

      {/* Feature Highlights Grid */}
      <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[
            {
              icon: <Truck className="w-6 h-6 text-brand-600" />,
              title: "Free Express Shipping",
              desc: "On all orders above ₹499"
            },
            {
              icon: <ShieldCheck className="w-6 h-6 text-brand-600" />,
              title: "100% Authentic",
              desc: "Directly from Rupa Official"
            },
            {
              icon: <RefreshCw className="w-6 h-6 text-brand-600" />,
              title: "Easy 7-Day Returns",
              desc: "Hassle-free exchange policy"
            },
            {
              icon: <Award className="w-6 h-6 text-brand-600" />,
              title: "Premium Fabric",
              desc: "100% Super-combed cotton"
            }
          ].map((item, idx) => (
            <div key={idx} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex items-start space-x-4">
              <div className="p-3 bg-brand-50 rounded-xl flex-shrink-0">
                {item.icon}
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900">{item.title}</h4>
                <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Featured collections */}
      <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-8 border-b border-gray-200/80 pb-4">
          <div>
            <span className="text-xs font-bold text-brand-600 uppercase tracking-widest">Explore Brands</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-gray-900 mt-1">
              Curated Collections
            </h2>
          </div>
          <Link
            to="/collections"
            className="hidden sm:flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-brand-700 transition-colors group"
          >
            <span>Explore All</span>
            <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {collections.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </div>
      </div>

      {/* Luxury Promo Banner */}
      <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-gray-900 via-brand-dark to-gray-900 text-white p-8 sm:p-14 shadow-2xl border border-gray-800">
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-brand-500/20 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold tracking-wider uppercase border border-brand-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              Crafted for Ultimate Comfort
            </span>
            <h3 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Experience Unmatched Softness & Durability
            </h3>
            <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
              Designed with breathable micro-stretch fabric technology to keep you fresh and active all day long.
            </p>
            <div className="pt-2">
              <Link
                to="/collections"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-white text-gray-900 font-bold text-sm hover:bg-gray-100 shadow-xl transition-all transform hover:-translate-y-0.5"
              >
                <span>Shop New Collection</span>
                <ArrowRight className="w-4 h-4 text-brand-600" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Featured products */}
      <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col items-center mb-10 text-center">
          <span className="text-xs font-bold text-brand-600 uppercase tracking-widest mb-1">Handpicked Selection</span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-gray-900">
            Trending Products
          </h2>
          <p className="text-gray-500 max-w-xl text-sm sm:text-base mt-2">
            Top-rated styles loved by thousands of customers across India.
          </p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

      {/* Brand Value & Quality Guarantee Banner */}
      <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <section className="bg-gradient-to-r from-gray-950 via-brand-dark to-gray-950 text-white py-14 px-6 sm:px-10 rounded-3xl border border-gray-800 shadow-2xl relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="relative z-10">
            <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-brand-500/20 text-brand-300 text-xs font-black tracking-widest uppercase border border-brand-500/30">
                <Sparkles className="w-3.5 h-3.5" />
                The Rupa Assurance
              </span>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
                Unmatched Quality & Comfort Guaranteed
              </h2>
              <p className="text-gray-400 text-xs sm:text-sm">
                Crafting India's most trusted innerwear and lifestyle apparel for over five decades.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Feature 1 */}
              <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 hover:border-brand-500/40 transition-all duration-300 group hover:-translate-y-1">
                <div className="w-10 h-10 rounded-xl bg-brand-600/20 text-brand-400 flex items-center justify-center mb-3 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-extrabold text-white mb-1">100% Authentic Rupa</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Directly dispatched from official Rupa manufacturing facilities with guaranteed authenticity.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 hover:border-brand-500/40 transition-all duration-300 group hover:-translate-y-1">
                <div className="w-10 h-10 rounded-xl bg-brand-600/20 text-brand-400 flex items-center justify-center mb-3 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                  <Truck className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-extrabold text-white mb-1">Pan-India Express Delivery</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Fast and reliable doorstep shipping covering 19,000+ pin codes across India.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 hover:border-brand-500/40 transition-all duration-300 group hover:-translate-y-1">
                <div className="w-10 h-10 rounded-xl bg-brand-600/20 text-brand-400 flex items-center justify-center mb-3 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-extrabold text-white mb-1">100% Secure Checkout</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Seamless and encrypted payments via UPI, NetBanking, Credit/Debit cards & COD.
                </p>
              </div>

              {/* Feature 4 */}
              <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 hover:border-brand-500/40 transition-all duration-300 group hover:-translate-y-1">
                <div className="w-10 h-10 rounded-xl bg-brand-600/20 text-brand-400 flex items-center justify-center mb-3 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                  <Headphones className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-extrabold text-white mb-1">Dedicated Customer Care</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Friendly toll-free support team ready to assist with sizing and orders.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Customer Reviews Slider Section */}
      <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <ReviewsSlider />
      </div>

      {/* FAQ Accordion Section */}
      <div className="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-xs font-bold text-brand-600 uppercase tracking-widest">Need Help?</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden transition-all shadow-sm">
              <button
                onClick={() => toggleFaq(index)}
                className="w-full p-5 text-left font-bold text-gray-900 text-sm sm:text-base flex justify-between items-center hover:text-brand-600 transition-colors"
              >
                <span>{faq.q}</span>
                {openFaq === index ? (
                  <ChevronUp className="w-5 h-5 text-brand-600 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                )}
              </button>
              {openFaq === index && (
                <div className="px-5 pb-5 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Instagram Community Grid Section */}
      <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-brand-600 font-bold text-sm">
            <Instagram className="w-4 h-4" />
            <span>@rupaofficial</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">Join The #RupaComfort Family</h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">Tag us on Instagram to be featured on our official store</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {[
            "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=500&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=500&auto=format&fit=crop"
          ].map((url, i) => (
            <div key={i} className="group relative rounded-2xl overflow-hidden aspect-square bg-gray-100 shadow-sm">
              <img src={url} alt={`Instagram ${i}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-2 font-bold text-xs">
                <Instagram className="w-4 h-4" />
                <span>Shop Look</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}