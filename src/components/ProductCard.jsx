import React from 'react';
import { Link } from 'react-router';
import { Star, ShoppingBag, Eye } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  const image = product.images?.edges?.[0]?.node || null;
  const price = parseFloat(product.priceRange?.minVariantPrice?.amount || 0);
  const currencyCode = product.priceRange?.minVariantPrice?.currencyCode || 'INR';
  const variantId = product.variants?.edges?.[0]?.node?.id || product.id;

  // Check compareAtPrice to calculate real discount if available in Shopify
  const rawCompareAtPrice = product.compareAtPriceRange?.minVariantPrice?.amount 
    ? parseFloat(product.compareAtPriceRange.minVariantPrice.amount) 
    : (product.variants?.edges?.[0]?.node?.compareAtPrice?.amount 
        ? parseFloat(product.variants.edges[0].node.compareAtPrice.amount) 
        : null);

  const hasDiscount = Boolean(rawCompareAtPrice && rawCompareAtPrice > price);
  const discountPercent = hasDiscount && rawCompareAtPrice > 0
    ? Math.round(((rawCompareAtPrice - price) / rawCompareAtPrice) * 100) 
    : 0;

  const formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 0,
  });

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const item = {
      id: product.id,
      variantId: variantId,
      title: product.title,
      price: price,
      image: image?.url || '',
      quantity: 1,
    };

    addToCart(item);
  };

  return (
    <Link 
      to={`/products/${product.handle}`} 
      className="group flex flex-col h-full bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1.5 border border-gray-100 relative"
    >
      {/* Discount Badge - Strictly render ternary to avoid 0 rendering */}
      {hasDiscount && discountPercent > 0 ? (
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
          <span className="bg-gradient-to-r from-red-600 to-red-700 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md">
            Sale {discountPercent}% OFF
          </span>
        </div>
      ) : null}

      {/* Product Image */}
      <div className="w-full relative overflow-hidden bg-gray-50">
        {image ? (
          <img
            loading="lazy"
            src={image.url}
            alt={image.altText || product.title}
            className="w-full h-full object-center object-cover aspect-[3/4] group-hover:scale-110 transition-transform duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full aspect-[3/4] flex items-center justify-center bg-gray-100">
            <span className="text-gray-400 text-xs">No image available</span>
          </div>
        )}
        
        {/* Quick View Hover Overlay */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 backdrop-blur-[2px]">
          <span className="bg-white text-gray-900 px-4 py-2 rounded-full text-xs font-bold shadow-lg flex items-center gap-1.5 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 hover:bg-brand-600 hover:text-white">
            <Eye className="w-3.5 h-3.5" />
            View Details
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-grow justify-between bg-white space-y-3">
        <div>
          {/* Star Rating */}
          <div className="flex items-center space-x-1 mb-1.5">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
              ))}
            </div>
            <span className="text-[11px] text-gray-500 font-medium pl-1">4.9 (48)</span>
          </div>

          {/* Title */}
          <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 group-hover:text-brand-600 transition-colors leading-snug">
            {product.title}
          </h3>
        </div>

        {/* Pricing & Add to Cart Action */}
        <div className="pt-2 border-t border-gray-50 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-base font-extrabold text-gray-900">
              {formatter.format(price)}
            </span>
            {hasDiscount ? (
              <span className="text-[11px] text-gray-400 line-through">
                {formatter.format(rawCompareAtPrice)}
              </span>
            ) : null}
          </div>

          <button
            onClick={handleAddToCart}
            className="p-2.5 rounded-full bg-brand-50 text-brand-600 hover:bg-brand-600 hover:text-white transition-all shadow-sm transform hover:scale-105 active:scale-95 flex items-center justify-center"
            title="Add to Cart"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Link>
  );
}