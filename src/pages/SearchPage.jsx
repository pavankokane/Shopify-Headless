import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, Link } from 'react-router';
import { searchProducts } from '../lib/shopify';
import ProductCard from '../components/ProductCard';
import { 
  Search, 
  Sparkles, 
  ArrowLeft, 
  SlidersHorizontal, 
  X, 
  RotateCcw, 
  Filter, 
  Check, 
  Grid2x2, 
  Grid3x3, 
  LayoutGrid 
} from 'lucide-react';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter States inside Search Results
  const [inSearchQuery, setInSearchQuery] = useState('');
  const [selectedSize, setSelectedSize] = useState('All');
  const [selectedColor, setSelectedColor] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [maxPrice, setMaxPrice] = useState(5000);
  const [sortBy, setSortBy] = useState('featured'); 
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  
  // Grid Columns State (4, 5, 6)
  const [gridCols, setGridCols] = useState(4);

  // Ref to product grid section for smooth scrolling
  const productsHeaderRef = useRef(null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    async function fetchSearchResults() {
      if (!query) {
        setProducts([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const results = await searchProducts(query);
        setProducts(results);
      } catch (err) {
        console.error('Error searching products:', err);
        setError('Failed to search products. Please try again later.');
      } finally {
        setLoading(false);
      }
    }

    fetchSearchResults();
  }, [query]);

  // Extract unique available filter options dynamically from search results
  const filterOptions = useMemo(() => {
    if (!products || products.length === 0) return { sizes: [], colors: [], types: [], maxAvailablePrice: 5000 };

    const sizesSet = new Set();
    const colorsSet = new Set();
    const typesSet = new Set();
    let highestPrice = 500;

    products.forEach(product => {
      // Product Type
      if (product.productType) {
        typesSet.add(product.productType.trim());
      }

      // Options (Size & Color)
      if (product.options && Array.isArray(product.options)) {
        product.options.forEach(opt => {
          const optName = opt.name.toLowerCase();
          if (optName.includes('size')) {
            opt.values.forEach(v => sizesSet.add(v));
          } else if (optName.includes('color') || optName.includes('colour')) {
            opt.values.forEach(v => colorsSet.add(v));
          }
        });
      }

      // Max price
      const price = parseFloat(product.priceRange?.minVariantPrice?.amount || 0);
      if (price > highestPrice) highestPrice = price;
    });

    return {
      sizes: Array.from(sizesSet),
      colors: Array.from(colorsSet),
      types: Array.from(typesSet),
      maxAvailablePrice: Math.ceil(highestPrice / 100) * 100 || 5000,
    };
  }, [products]);

  // Process filtered and sorted products
  const filteredProducts = useMemo(() => {
    if (!products) return [];

    let result = [...products];

    // Filter by additional search refinement query
    if (inSearchQuery.trim()) {
      const q = inSearchQuery.toLowerCase().trim();
      result = result.filter(p => p.title.toLowerCase().includes(q));
    }

    // Filter by Product Type
    if (selectedType !== 'All') {
      result = result.filter(p => p.productType === selectedType);
    }

    // Filter by Size
    if (selectedSize !== 'All') {
      result = result.filter(p => {
        const sizeOption = p.options?.find(opt => opt.name.toLowerCase().includes('size'));
        return sizeOption ? sizeOption.values.includes(selectedSize) : false;
      });
    }

    // Filter by Color
    if (selectedColor !== 'All') {
      result = result.filter(p => {
        const colorOption = p.options?.find(opt => opt.name.toLowerCase().includes('color') || opt.name.toLowerCase().includes('colour'));
        return colorOption ? colorOption.values.includes(selectedColor) : false;
      });
    }

    // Filter by max price
    result = result.filter(p => {
      const price = parseFloat(p.priceRange?.minVariantPrice?.amount || 0);
      return price <= maxPrice;
    });

    // Sort products
    if (sortBy === 'price-low-high') {
      result.sort((a, b) => parseFloat(a.priceRange.minVariantPrice.amount) - parseFloat(b.priceRange.minVariantPrice.amount));
    } else if (sortBy === 'price-high-low') {
      result.sort((a, b) => parseFloat(b.priceRange.minVariantPrice.amount) - parseFloat(a.priceRange.minVariantPrice.amount));
    } else if (sortBy === 'title-az') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  }, [products, inSearchQuery, selectedType, selectedSize, selectedColor, maxPrice, sortBy]);

  // Scroll to top of product grid section when filters change
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    if (productsHeaderRef.current) {
      const yOffset = -100;
      const element = productsHeaderRef.current;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }, [inSearchQuery, selectedSize, selectedColor, selectedType, maxPrice, sortBy]);

  const hasActiveFilters = inSearchQuery !== '' || selectedType !== 'All' || selectedSize !== 'All' || selectedColor !== 'All' || maxPrice < 5000;

  const resetFilters = () => {
    setInSearchQuery('');
    setSelectedType('All');
    setSelectedSize('All');
    setSelectedColor('All');
    setMaxPrice(5000);
    setSortBy('featured');
  };

  // Helper for Grid Columns Tailwind Class
  const getGridColsClass = () => {
    if (gridCols === 6) return 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6';
    if (gridCols === 5) return 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5';
    return 'grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4'; // default 4
  };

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
        <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
        <p className="text-gray-700">{error}</p>
      </div>
    );
  }

  if (!query) {
    return (
      <div className="text-center py-24 max-w-md mx-auto">
        <div className="w-20 h-20 bg-brand-50 text-brand-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <Search className="h-10 w-10" />
        </div>
        <h2 className="text-3xl font-extrabold text-gray-900">Search Our Catalog</h2>
        <p className="mt-3 text-gray-500 text-base">Enter keywords in the search bar above to discover products.</p>
      </div>
    );
  }

  // Sidebar Filter Component Content
  const SidebarContent = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-brand-600" />
          <h2 className="text-base font-black text-gray-900">Search Filters</h2>
        </div>
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1 bg-red-50 px-2.5 py-1 rounded-full transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Reset All
          </button>
        )}
      </div>

      {/* 1. Search Box */}
      <div className="space-y-2">
        <label className="text-xs font-black uppercase tracking-wider text-gray-500">Filter Keyword</label>
        <div className="relative flex items-center">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={inSearchQuery}
            onChange={(e) => setInSearchQuery(e.target.value)}
            placeholder="Filter results..."
            className="w-full pl-9 pr-8 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-900 focus:outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-500/10 transition-all"
          />
          {inSearchQuery && (
            <button 
              onClick={() => setInSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Product Type / Category */}
      {filterOptions.types.length > 0 && (
        <div className="space-y-2.5">
          <label className="text-xs font-black uppercase tracking-wider text-gray-500">Category / Type</label>
          <div className="space-y-1 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
            <button
              onClick={() => setSelectedType('All')}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                selectedType === 'All' 
                  ? 'bg-brand-600 text-white font-extrabold shadow-sm' 
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span>All Categories</span>
              {selectedType === 'All' && <Check className="w-3.5 h-3.5" />}
            </button>
            {filterOptions.types.map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                  selectedType === type 
                    ? 'bg-brand-600 text-white font-extrabold shadow-sm' 
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="truncate">{type}</span>
                {selectedType === type && <Check className="w-3.5 h-3.5" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. Size Filter */}
      {filterOptions.sizes.length > 0 && (
        <div className="space-y-2.5">
          <label className="text-xs font-black uppercase tracking-wider text-gray-500">Size</label>
          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1 custom-scrollbar">
            <button
              onClick={() => setSelectedSize('All')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                selectedSize === 'All'
                  ? 'bg-gray-900 text-white border-gray-900 shadow-sm'
                  : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-400'
              }`}
            >
              All
            </button>
            {filterOptions.sizes.map((size) => (
              <button
                key={size}
                onClick={() => setSelectedSize(size)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                  selectedSize === size
                    ? 'bg-gray-900 text-white border-gray-900 shadow-sm scale-105'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-400'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 4. Color Filter */}
      {filterOptions.colors.length > 0 && (
        <div className="space-y-2.5">
          <label className="text-xs font-black uppercase tracking-wider text-gray-500">Color</label>
          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1 custom-scrollbar">
            <button
              onClick={() => setSelectedColor('All')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                selectedColor === 'All'
                  ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                  : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-400'
              }`}
            >
              All
            </button>
            {filterOptions.colors.map((color) => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                  selectedColor === color
                    ? 'bg-brand-600 text-white border-brand-600 shadow-sm scale-105'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-400'
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 5. Max Price Slider */}
      <div className="space-y-2.5 pt-2 border-t border-gray-100">
        <div className="flex justify-between items-center text-xs font-black uppercase tracking-wider text-gray-500">
          <span>Max Price</span>
          <span className="text-brand-600 font-extrabold text-sm">₹{maxPrice}</span>
        </div>
        <input
          type="range"
          min="100"
          max={filterOptions.maxAvailablePrice}
          step="50"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-brand-600 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] font-bold text-gray-400">
          <span>₹100</span>
          <span>₹{filterOptions.maxAvailablePrice}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="pb-20 animate-fade-in bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 2xl:max-w-full 2xl:px-[5%]">
        
        {/* Header Banner */}
        <div className="py-8 sm:py-10 my-6 bg-gradient-to-br from-gray-950 via-brand-dark to-gray-950 text-white rounded-3xl p-6 sm:p-12 shadow-2xl relative overflow-hidden border border-gray-800">
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-brand-500/20 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 space-y-3">
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 text-xs font-bold text-brand-300 hover:text-white transition-colors bg-white/10 px-3.5 py-1.5 rounded-full backdrop-blur-md border border-white/10"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Collections
            </Link>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white drop-shadow-md">
              "{query}"
            </h1>
            <p className="text-xs sm:text-sm text-gray-300 max-w-xl font-medium">
              Found <span className="text-white font-bold">{filteredProducts.length}</span> matching products in search
            </p>
          </div>
        </div>

        {/* Main Sidebar + Content Grid */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* DESKTOP SIDEBAR FILTER */}
          <aside className="hidden lg:block w-72 flex-shrink-0 bg-white rounded-3xl p-6 border border-gray-100 shadow-xl sticky top-24 max-h-[calc(100vh-120px)] overflow-y-auto custom-scrollbar">
            <SidebarContent />
          </aside>

          {/* MOBILE FILTER OVERLAY / SLIDE DRAWER */}
          {showMobileSidebar && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowMobileSidebar(false)}></div>
              <div className="relative ml-auto w-full max-w-xs bg-white h-full p-6 shadow-2xl overflow-y-auto flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-100">
                    <h3 className="text-base font-black text-gray-900">Filters</h3>
                    <button 
                      onClick={() => setShowMobileSidebar(false)}
                      className="p-1 text-gray-500 hover:text-gray-900 rounded-full bg-gray-100"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <SidebarContent />
                </div>
                <button
                  onClick={() => setShowMobileSidebar(false)}
                  className="mt-6 w-full py-3 bg-brand-600 text-white font-bold text-xs rounded-full shadow-lg"
                >
                  Apply Filters ({filteredProducts.length})
                </button>
              </div>
            </div>
          )}

          {/* RIGHT PRODUCT GRID AREA */}
          <main className="flex-1 w-full" ref={productsHeaderRef}>
            
            {/* Top Bar (Mobile filter trigger + Active Filter badges + Grid Switcher + Sort) */}
            <div className="bg-white rounded-2xl p-4 mb-6 border border-gray-100 shadow-sm flex flex-wrap items-center justify-between gap-4">
              
              {/* Mobile Filter Button */}
              <button
                onClick={() => setShowMobileSidebar(true)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-full text-xs font-black shadow-md hover:bg-gray-800 transition-colors"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters {hasActiveFilters && '• Active'}
              </button>

              {/* Active Filter Badges */}
              <div className="flex items-center gap-2 flex-wrap text-xs">
                {selectedType !== 'All' && (
                  <span className="inline-flex items-center gap-1 bg-brand-50 text-brand-700 font-black px-3 py-1 rounded-full border border-brand-200/60">
                    {selectedType}
                    <button onClick={() => setSelectedType('All')}><X className="w-3 h-3 hover:text-brand-900" /></button>
                  </span>
                )}
                {selectedSize !== 'All' && (
                  <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-900 font-black px-3 py-1 rounded-full border border-gray-200">
                    Size: {selectedSize}
                    <button onClick={() => setSelectedSize('All')}><X className="w-3 h-3 hover:text-gray-600" /></button>
                  </span>
                )}
                {selectedColor !== 'All' && (
                  <span className="inline-flex items-center gap-1 bg-brand-50 text-brand-700 font-black px-3 py-1 rounded-full border border-brand-200/60">
                    Color: {selectedColor}
                    <button onClick={() => setSelectedColor('All')}><X className="w-3 h-3 hover:text-brand-900" /></button>
                  </span>
                )}
                {maxPrice < 5000 && (
                  <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-900 font-black px-3 py-1 rounded-full border border-gray-200">
                    ≤ ₹{maxPrice}
                    <button onClick={() => setMaxPrice(5000)}><X className="w-3 h-3 hover:text-gray-600" /></button>
                  </span>
                )}
                {inSearchQuery && (
                  <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-900 font-black px-3 py-1 rounded-full border border-gray-200">
                    Keyword: "{inSearchQuery}"
                    <button onClick={() => setInSearchQuery('')}><X className="w-3 h-3 hover:text-gray-600" /></button>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 ml-auto">
                {/* Grid View Switcher (4, 5, 6 columns) */}
                <div className="hidden sm:flex items-center gap-1 bg-gray-100 p-1 rounded-xl border border-gray-200">
                  <button
                    onClick={() => setGridCols(4)}
                    className={`p-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1 ${
                      gridCols === 4
                        ? 'bg-white text-gray-900 shadow-sm font-extrabold'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                    title="4 Columns Grid"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>4</span>
                  </button>
                  
                  <button
                    onClick={() => setGridCols(5)}
                    className={`p-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1 ${
                      gridCols === 5
                        ? 'bg-white text-gray-900 shadow-sm font-extrabold'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                    title="5 Columns Grid"
                  >
                    <Grid3x3 className="w-3.5 h-3.5" />
                    <span>5</span>
                  </button>

                  <button
                    onClick={() => setGridCols(6)}
                    className={`p-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1 ${
                      gridCols === 6
                        ? 'bg-white text-gray-900 shadow-sm font-extrabold'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                    title="6 Columns Grid"
                  >
                    <Grid2x2 className="w-3.5 h-3.5" />
                    <span>6</span>
                  </button>
                </div>

                {/* Sort Dropdown */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-gray-400 uppercase tracking-wider hidden md:inline">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-gray-50 border border-gray-200 text-gray-900 text-xs font-extrabold rounded-full px-4 py-2 focus:outline-none focus:border-brand-600 focus:bg-white cursor-pointer shadow-xs"
                  >
                    <option value="featured">Featured Sort</option>
                    <option value="price-low-high">Price: Low to High</option>
                    <option value="price-high-low">Price: High to Low</option>
                    <option value="title-az">Name: A to Z</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Products Grid */}
            {filteredProducts.length === 0 ? (
              <div className="text-center py-24 bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
                <Sparkles className="w-12 h-12 text-brand-500 mx-auto mb-4 animate-pulse" />
                <h3 className="text-xl font-black text-gray-900">No products match your search filters</h3>
                <p className="text-gray-500 text-sm mt-1 max-w-md mx-auto">
                  Try clearing your search filters to view all results for "{query}".
                </p>
                <button
                  onClick={resetFilters}
                  className="mt-6 px-8 py-3 bg-brand-600 text-white font-bold text-xs rounded-full shadow-lg hover:bg-brand-700 transition-all transform hover:-translate-y-0.5"
                >
                  Reset Search Filters
                </button>
              </div>
            ) : (
              <div className={`grid gap-4 sm:gap-6 ${getGridColsClass()}`}>
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

          </main>
        </div>

      </div>
    </div>
  );
}