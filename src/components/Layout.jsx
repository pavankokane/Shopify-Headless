import React, { useState } from "react";
import { Link, useLocation } from "react-router";
import { ShoppingCart, Menu, X, Truck, ShieldCheck, RefreshCw, PhoneCall, Send, Instagram, Facebook, Twitter, Youtube, Flame, ChevronDown, Lock, Headphones, Sparkles } from "lucide-react";
import { useCart } from "../context/CartContext";
import logo from "../assets/rupa_logo.png";
import SearchBar from '../components/SearchBar';
import CartDrawer from '../components/CartDrawer';

export default function Layout({ children }) {
  const { cartCount, openCart } = useCart();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Collections', path: '/collections' },
    { name: 'Torrido', path: '/collections/torrido' },
    { name: 'Colors', path: '/collections/colors' },
    { name: 'Jon', path: '/collections/jon' },
    { name: 'Frontline', path: '/collections/frontline' },
    { name: 'Thermals', path: '/collections/thermal' },
    { name: 'Leggings', path: '/collections/leggings' },
    { name: 'Blog', path: '/blogs' },
    { name: 'Sale', path: '/sale', badge: 'HOT' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900 font-sans">
      {/* Cart Drawer Component */}
      <CartDrawer />

      {/* Top Announcement Bar */}
      <div className="bg-gradient-to-r from-gray-900 via-brand-dark to-gray-900 text-white text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center 2xl:max-w-full 2xl:px-[5%]">
          <div className="flex items-center space-x-2 mx-auto sm:mx-0">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-medium tracking-wide">
              🔥 SPECIAL OFFER: FREE EXPRESS SHIPPING ACROSS INDIA | USE CODE <span className="text-yellow-300 font-bold">RUPA10</span>
            </span>
          </div>
          <div className="hidden sm:flex items-center space-x-6 text-gray-300 text-xs">
            <span className="flex items-center gap-1.5"><Truck className="w-3.5 h-3.5 text-brand-500" /> Free Returns</span>
            <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-brand-500" /> 100% Authentic</span>
            <span className="flex items-center gap-1.5"><PhoneCall className="w-3.5 h-3.5 text-brand-500" /> Support: 1800 1235 001</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 glass shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 2xl:max-w-full 2xl:px-[5%]">
          <div className="flex justify-between h-20 items-center">
            {/* Logo & Nav */}
            <div className="flex items-center space-x-6 lg:space-x-8">
              <Link to="/" className="w-28 sm:w-32 py-2 block transform hover:scale-105 transition-transform duration-300">
                <img src={logo} alt="Rupa Store Logo" className="w-full h-auto object-contain" />
              </Link>
              
              <nav className="hidden lg:flex items-center space-x-1">
                {navLinks.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      className={`relative px-3.5 py-1.5 rounded-full text-xs xl:text-sm transition-all duration-200 flex items-center gap-1.5 ${
                        isActive
                          ? "bg-brand-50 text-brand-600 font-extrabold"
                          : "text-gray-700 hover:text-brand-600 hover:bg-gray-100/60 font-semibold"
                      }`}
                    >
                      <span>{item.name}</span>
                      {item.badge && (
                        <span className="bg-gradient-to-r from-red-500 to-red-600 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-full shadow-sm animate-pulse">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Search, Cart & Mobile Toggle */}
            <div className="flex items-center space-x-3 sm:space-x-5">
              <div className="hidden sm:block">
                <SearchBar />
              </div>

              {/* Cart Drawer Trigger Button */}
              <button
                onClick={openCart}
                className="relative p-2.5 text-gray-700 hover:text-brand-600 hover:bg-gray-100/70 rounded-full transition-all duration-200 group"
                aria-label="Open Cart Drawer"
              >
                <ShoppingCart className="h-6 w-6 transform group-hover:scale-110 transition-transform" />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold leading-none text-white transform bg-brand-600 rounded-full shadow-md">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                className="lg:hidden inline-flex items-center justify-center p-2 rounded-xl text-gray-700 hover:bg-gray-100 focus:outline-none transition-colors"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? (
                  <X className="block h-6 w-6" aria-hidden="true" />
                ) : (
                  <Menu className="block h-6 w-6" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden glass border-t border-gray-200/80 absolute w-full animate-fade-in-up shadow-2xl">
            <div className="p-4 space-y-2">
              <div className="mb-4">
                <SearchBar />
              </div>
              {navLinks.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-base transition-colors ${
                      isActive
                        ? "bg-brand-600 text-white font-extrabold shadow-md"
                        : "text-gray-800 hover:text-brand-600 hover:bg-brand-50 font-semibold"
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span>{item.name}</span>
                    {item.badge && (
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        isActive ? "bg-white text-brand-600" : "bg-red-500 text-white"
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>



      {/* Footer */}
      <footer className="bg-gray-950 text-gray-400 pt-16 pb-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 2xl:max-w-full 2xl:px-[5%]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-12 border-b border-gray-800">
            {/* Brand Column */}
            <div className="lg:col-span-2 space-y-4">
              <Link to="/" className="inline-block">
                <img src={logo} alt="Rupa Logo" className="w-32 h-auto brightness-0 invert opacity-90 hover:opacity-100 transition-opacity" />
              </Link>
              <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
                Rupa is India's leading innerwear and comfort wear brand, crafting premium quality apparel designed for maximum comfort and style.
              </p>
              <div className="flex items-center space-x-3 pt-1">
                <a href="#" className="p-2 rounded-full bg-gray-900 hover:bg-brand-600 text-gray-300 hover:text-white transition-colors" aria-label="Facebook">
                  <Facebook className="w-3.5 h-3.5" />
                </a>
                <a href="#" className="p-2 rounded-full bg-gray-900 hover:bg-brand-600 text-gray-300 hover:text-white transition-colors" aria-label="Instagram">
                  <Instagram className="w-3.5 h-3.5" />
                </a>
                <a href="#" className="p-2 rounded-full bg-gray-900 hover:bg-brand-600 text-gray-300 hover:text-white transition-colors" aria-label="Twitter">
                  <Twitter className="w-3.5 h-3.5" />
                </a>
                <a href="#" className="p-2 rounded-full bg-gray-900 hover:bg-brand-600 text-gray-300 hover:text-white transition-colors" aria-label="Youtube">
                  <Youtube className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-white font-semibold text-xs tracking-wider uppercase mb-4">Quick Links</h3>
              <ul className="space-y-2.5 text-xs">
                <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
                <li><Link to="/collections" className="hover:text-white transition-colors">All Collections</Link></li>
                <li><Link to="/cart" className="hover:text-white transition-colors">Shopping Cart</Link></li>
              </ul>
            </div>

            {/* Collections / Brands */}
            <div>
              <h3 className="text-white font-semibold text-xs tracking-wider uppercase mb-4">Brands</h3>
              <ul className="space-y-2.5 text-xs">
                <li><Link to="/collections/torrido" className="hover:text-white transition-colors">Torrido (Thermal)</Link></li>
                <li><Link to="/collections/colors" className="hover:text-white transition-colors">Colors (Fashion)</Link></li>
                <li><Link to="/collections/jon" className="hover:text-white transition-colors">Jon (Everyday)</Link></li>
                <li><Link to="/collections/frontline" className="hover:text-white transition-colors">Frontline</Link></li>
                <li><Link to="/collections/macroman" className="hover:text-white transition-colors">Macroman</Link></li>
              </ul>
            </div>

            {/* Newsletter Subscribe */}
            <div className="space-y-3">
              <h3 className="text-white font-semibold text-xs tracking-wider uppercase mb-4">Subscribe</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.
              </p>
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email address..."
                    className="w-full pl-3.5 pr-9 py-2.5 rounded-xl bg-gray-900 border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-brand-500 text-xs font-medium"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
                {subscribed && (
                  <p className="text-emerald-400 text-[11px] font-bold animate-fade-in">
                    🎉 Thank you for subscribing!
                  </p>
                )}
              </form>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
            <p>&copy; {new Date().getFullYear()} Rupa Store. All rights reserved. Powered by Shopify Headless.</p>
            <div className="flex items-center space-x-4">
              <span>UPI</span>
              <span>•</span>
              <span>Visa</span>
              <span>•</span>
              <span>Mastercard</span>
              <span>•</span>
              <span>NetBanking</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
