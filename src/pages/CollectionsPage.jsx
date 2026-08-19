import React, { useState, useEffect } from 'react';
import { getCollections } from '../lib/shopify';
import CollectionCard from '../components/CollectionCard';
import { Search, X } from 'lucide-react';

export default function CollectionsPage() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchCollections() {
      try {
        setLoading(true);
        const collectionsData = await getCollections();
        setCollections(collectionsData);
      } catch (err) {
        console.error('Error fetching collections:', err);
        setError('Failed to load collections. Please try again later.');
      } finally {
        setLoading(false);
      }
    }

    fetchCollections();
  }, []);

  const filteredCollections = collections.filter(collection => 
    collection.title.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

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
    <div className="animate-fade-in pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 2xl:max-w-full 2xl:px-[5%]">
        <div className="py-12 text-center max-w-2xl mx-auto space-y-4">
          <span className="text-xs font-bold text-brand-600 uppercase tracking-widest">Brand Catalog</span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900">
            Our Collections
          </h1>
          <p className="text-base text-gray-500">
            Discover a curated selection of premium products, designed to elevate your everyday comfort.
          </p>

          {/* Collection Filter Search */}
          <div className="pt-4 max-w-md mx-auto">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search collections (e.g., Torrido, Colors...)"
                className="w-full pl-11 pr-10 py-3 bg-white border border-gray-200 rounded-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 shadow-sm"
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
          </div>
        </div>

        {filteredCollections.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 p-8">
            <h3 className="text-lg font-bold text-gray-900">No collections found</h3>
            <p className="text-gray-500 text-sm mt-1">Try searching for another collection name.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredCollections.map((collection) => (
              collection.products?.nodes?.[0] ? <CollectionCard key={collection.id} collection={collection} /> : null
            ))}
          </div>
        )}
      </div>
    </div>
  );
}