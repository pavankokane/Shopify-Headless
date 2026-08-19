import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router';
import { getSaleProducts } from '../lib/shopify';
import ProductCard from '../components/ProductCard';
import { Search, X, Flame, Sparkles, SlidersHorizontal, RotateCcw } from 'lucide-react';

export default function SalePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('discount-desc'); // 'discount-desc', 'price-low-high', 'price-high-low', 'title-az'
  const [maxPrice, setMaxPrice] = useState(5000);

  useEffect(() => {
    async function fetchSaleData() {
      try {
        setLoading(true);
        const saleItems = await getSaleProducts();
        setProducts(saleItems);
      } catch (err) {
        console.error('Error fetching sale products:', err);
        setError('Failed to load sale products. Please try again later.');
      } finally {
        setLoading(false);
      }
    }

    fetchSaleData();
  }, []);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    if (!products) return [];

    let result = [...products];

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(p => p.title.toLowerCase().includes(q));
    }

    // Filter by max price
    result = result.filter(p => {
      const price = parseFloat(p.priceRange?.minVariantPrice?.amount || 0);
      return price <= maxPrice;
    });

    // Helper to calculate discount percentage
    const getDiscountPercent = (p) => {
      const price = parseFloat(p.priceRange?.minVariantPrice?.amount || 0);
      const compareAt = parseFloat(p.compareAtPriceRange?.minVariantPrice?.amount || 0);
      if (compareAt > price && compareAt > 0) {
        return Math.round(((compareAt - price) / compareAt) * 100);
      }
      return 0;
    };

    // Sort products
    if (sortBy === 'discount-desc') {
      result.sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));
    } else if (sortBy === 'price-low-high') {
      result.sort((a, b) => parseFloat(a.priceRange.minVariantPrice.amount) - parseFloat(b.priceRange.minVariantPrice.amount));
    } else if (sortBy === 'price-high-low') {
      result.sort((a, b) => parseFloat(b.priceRange.minVariantPrice.amount) - parseFloat(a.priceRange.minVariantPrice.amount));
    } else if (sortBy === 'title-az') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  }, [products, searchQuery, sortBy, maxPrice]);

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
        <p className="text-gray-700 mb-6">{error}</p>
        <Link to="/collections" className="inline-block bg-brand-600 text-white font-bold px-6 py-3 rounded-full hover:bg-brand-700 transition-colors">
          Browse All Collections
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-gray-50/50 pb-20 animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 2xl:max-w-full 2xl:px-[5%]">
        
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs font-bold text-gray-400 mb-6">
          <Link to="/" className="hover:text-gray-900 transition-colors">Home</Link>
          <span>/</span>
          <span className="text-gray-900 font-extrabold">Exclusive Sale</span>
        </nav>

        {/* Hero Header Card */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-gray-900 via-brand-950 to-black text-white p-8 sm:p-12 mb-10 shadow-2xl">
          <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-red-600 to-amber-600 text-white text-xs font-black uppercase tracking-widest shadow-lg">
              <Flame className="w-4 h-4 fill-white" />
              <span>Limited Time Offers</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
              On Sale Items
            </h1>
            <p className="text-base sm:text-lg text-gray-300 font-medium">
              Discover curated luxury comfort wear at special prices. Save up to 50% on selected styles.
            </p>
            <div className="pt-2 flex items-center gap-3 text-xs font-bold text-brand-300">
              <span className="flex items-center gap-1"><Sparkles className="w-4 h-4" /> 100% Genuine Quality</span>
              <span>•</span>
              <span>Free Delivery On Orders ₹499+</span>
            </div>
          </div>
        </div>

        {/* Filter & Toolbar */}
        <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-5 sm:p-6 mb-10 border border-gray-100 shadow-lg flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          
          {/* Search inside Sale */}
          <div className="relative flex-1 max-w-md flex items-center">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sale products..."
              className="w-full pl-11 pr-10 py-3 bg-gray-50/80 border border-gray-200 rounded-full text-sm font-bold text-gray-900 focus:outline-none focus:bg-white focus:border-brand-600 focus:ring-4 focus:ring-brand-500/10 transition-all"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Price Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-gray-400 uppercase tracking-wider">Max Price:</span>
              <span className="text-xs font-black text-brand-600 bg-brand-50 px-2.5 py-1 rounded-full">₹{maxPrice}</span>
              <input 
                type="range" 
                min="100" 
                max="5000" 
                step="50"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-24 sm:w-32 accent-brand-600 cursor-pointer"
              />
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-gray-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-gray-50/80 border border-gray-200 rounded-full px-4 py-2.5 text-xs font-black text-gray-900 focus:outline-none focus:bg-white focus:border-brand-600 cursor-pointer"
              >
                <option value="discount-desc">Highest Discount</option>
                <option value="price-low-high">Price: Low to High</option>
                <option value="price-high-low">Price: High to Low</option>
                <option value="title-az">Name: A to Z</option>
              </select>
            </div>

            {(searchQuery || maxPrice < 5000 || sortBy !== 'discount-desc') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setMaxPrice(5000);
                  setSortBy('discount-desc');
                }}
                className="p-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
                title="Reset Filters"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
            <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-4 text-brand-600">
              <Flame className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-gray-900">No sale products match your filter</h3>
            <p className="text-gray-500 text-sm mt-1 max-w-sm mx-auto">
              Try adjusting your max price slider or clearing your search term to see available deals.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setMaxPrice(5000);
                setSortBy('discount-desc');
              }}
              className="mt-6 px-6 py-2.5 bg-gray-900 text-white rounded-full text-xs font-black hover:bg-gray-800 transition-all shadow-md"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
