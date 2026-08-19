import React from 'react';
import { Link } from 'react-router';
import { ArrowRight, Sparkles, ShoppingBag } from 'lucide-react';

export default function CollectionCard({ collection }) {
  const imageUrl = collection.image?.url || collection.products?.nodes?.[0]?.featuredImage?.url;
  const imageAlt = collection.image?.altText || collection.products?.nodes?.[0]?.featuredImage?.altText || collection.title;
  const itemCount = collection.products?.nodes?.length || 8;

  return (
    <Link 
      to={`/collections/${collection.handle}`} 
      className="group flex flex-col bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 relative"
    >
      {/* Image Container with Hover Zoom */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-gray-100">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={imageAlt}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-brand-50 to-gray-100 flex items-center justify-center">
            <ShoppingBag className="w-12 h-12 text-brand-400" />
          </div>
        )}

        {/* Enhanced Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent opacity-90 group-hover:opacity-95 transition-opacity duration-300" />

        {/* Floating Top Pill Badges */}
        <div className="absolute top-4 inset-x-4 flex items-center justify-between z-10">
          <span className="inline-flex items-center gap-1.5 bg-white/90 backdrop-blur-md text-gray-900 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm border border-white/50">
            <Sparkles className="w-3 h-3 text-brand-600" />
            Collection
          </span>

          <span className="bg-black/50 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full border border-white/20">
            {itemCount}+ Items
          </span>
        </div>

        {/* Bottom Content Area */}
        <div className="absolute bottom-0 inset-x-0 p-6 z-10 flex flex-col justify-end space-y-3">
          <div>
            <h3 className="text-2xl font-black text-white tracking-tight drop-shadow-md">
              {collection.title}
            </h3>
            <p className="text-xs text-gray-200 mt-1 line-clamp-1 font-medium">
              Explore premium range & everyday essentials
            </p>
          </div>

          <div className="pt-1 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 bg-white text-gray-900 group-hover:bg-brand-600 group-hover:text-white px-4 py-2 rounded-full text-xs font-bold transition-all shadow-md group-hover:shadow-lg">
              <span>View Collection</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}