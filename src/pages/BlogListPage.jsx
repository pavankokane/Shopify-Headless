import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { getArticles } from '../lib/shopify';
import { Calendar, Clock, User, ArrowRight, Search, Sparkles, BookOpen, Mail, X } from 'lucide-react';

export default function BlogListPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [subscribed, setSubscribed] = useState(false);
  const [emailInput, setEmailInput] = useState('');

  useEffect(() => {
    async function fetchArticles() {
      try {
        setLoading(true);
        const data = await getArticles();
        setArticles(data);
      } catch (err) {
        console.error("Failed to load blog articles:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchArticles();
  }, []);

  const categoriesList = ['All', 'Guide', 'Care Guide', 'Fabric Innovation', 'Style Trends'];

  const getCategoryCount = (cat) => {
    if (cat === 'All') return articles.length;
    return articles.filter(a => a.category === cat).length;
  };

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
                          article.excerpt?.toLowerCase().includes(searchQuery.toLowerCase().trim());
    const matchesCategory = selectedCategory === 'All' || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const featuredArticle = filteredArticles[0];
  const remainingArticles = filteredArticles.slice(1);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (emailInput) {
      setSubscribed(true);
      setEmailInput('');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-brand-600"></div>
      </div>
    );
  }

  return (
    <div className="pb-20 animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 2xl:max-w-full 2xl:px-[5%]">
        
        {/* Header Hero Section */}
        <div className="py-14 my-6 bg-gradient-to-r from-gray-950 via-gray-900 to-brand-dark text-white rounded-3xl p-8 sm:p-14 shadow-2xl relative overflow-hidden text-center max-w-5xl mx-auto border border-white/10">
          {/* Subtle Ambient Red Glow Background */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold tracking-wider uppercase border border-brand-500/30 mb-4 shadow-sm">
            <BookOpen className="w-4 h-4 text-brand-400" />
            Style & Fabric Journal
          </span>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight drop-shadow-sm">
            The Rupa Lifestyle Journal
          </h1>

          <p className="mt-4 text-sm sm:text-base text-gray-300 max-w-2xl mx-auto leading-relaxed font-normal">
            Expert insights on winter thermal layering, innerwear fabric care, and picking the most comfortable cotton fits for your everyday lifestyle.
          </p>

          {/* Search Bar with Clear Button */}
          <div className="mt-8 max-w-lg mx-auto relative z-10">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles (e.g. thermals, fabric care...)"
              className="w-full pl-11 pr-10 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-sm text-white placeholder-gray-400 focus:outline-none focus:bg-white focus:text-gray-900 focus:placeholder-gray-400 transition-all shadow-lg"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors p-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Pills Filter Bar */}
        <div className="my-8 flex items-center justify-center flex-wrap gap-2.5 sm:gap-3">
          {categoriesList.map((category) => {
            const count = getCategoryCount(category);
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all transform hover:scale-105 shadow-sm flex items-center gap-2 ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200/80'
                }`}
              >
                <span>{category}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Featured Article Card */}
        {featuredArticle && !searchQuery && selectedCategory === 'All' && (
          <div className="mb-14">
            <div className="flex items-center gap-2 text-xs font-extrabold text-brand-600 uppercase tracking-widest mb-3">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-600"></span>
              </span>
              Featured Story
            </div>
            
            <Link
              to={`/blogs/${featuredArticle.handle}`}
              className="group relative rounded-3xl overflow-hidden bg-white border border-gray-100 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-0 transition-all duration-500 hover:shadow-2xl hover:border-brand-200"
            >
              <div className="lg:col-span-7 relative aspect-[16/9] lg:aspect-auto overflow-hidden bg-gray-100 min-h-[320px]">
                <img
                  src={featuredArticle.image?.url}
                  alt={featuredArticle.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <span className="absolute top-4 left-4 bg-brand-600 text-white text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider shadow-md">
                  {featuredArticle.category || 'Article'}
                </span>
              </div>

              <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between bg-white">
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500">
                    <Calendar className="w-3.5 h-3.5 text-brand-600" />
                    {featuredArticle.publishedAt 
                      ? new Date(featuredArticle.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                      : 'Recent Story'
                    }
                  </span>
                  
                  <h2 className="text-2xl sm:text-3xl font-black text-gray-900 group-hover:text-brand-600 transition-colors leading-snug">
                    {featuredArticle.title}
                  </h2>

                  <p className="text-gray-600 text-sm sm:text-base line-clamp-3 leading-relaxed">
                    {featuredArticle.excerpt}
                  </p>
                </div>
                
                <div className="pt-6 border-t border-gray-100 flex items-center justify-between mt-6 text-xs text-gray-500 font-medium">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5 text-gray-700 font-bold">
                      <User className="w-3.5 h-3.5 text-brand-600" />
                      {featuredArticle.authorV2?.name || 'Rupa Editorial'}
                    </span>
                    <span className="flex items-center gap-1 text-gray-500">
                      <Clock className="w-3.5 h-3.5" />
                      {featuredArticle.readTime || '4 min read'}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-brand-600 font-extrabold group-hover:translate-x-1 transition-transform">
                    Read Story <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </Link>
          </div>
        )}

        {/* Article Grid */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-gray-200/80 pb-4">
            <h3 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
              <span>{selectedCategory === 'All' ? 'All Articles' : `${selectedCategory} Articles`}</span>
              <span className="text-sm font-semibold text-brand-600 bg-brand-50 px-2.5 py-0.5 rounded-full">
                {filteredArticles.length}
              </span>
            </h3>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
              <Sparkles className="w-10 h-10 text-gray-400 mx-auto mb-3" />
              <h4 className="text-base font-bold text-gray-900">No articles found</h4>
              <p className="text-xs text-gray-500 mt-1">Try clearing your search query or choosing another category tab.</p>
              <button
                onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                className="mt-4 px-5 py-2 bg-gray-900 hover:bg-brand-600 text-white rounded-full text-xs font-bold transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {(searchQuery || selectedCategory !== 'All' ? filteredArticles : remainingArticles).map((article) => (
                <Link
                  key={article.id}
                  to={`/blogs/${article.handle}`}
                  className="group flex flex-col bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1.5 hover:border-brand-200"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-gray-50">
                    <img
                      src={article.image?.url}
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                    <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-gray-900 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm border border-white/60">
                      {article.category || 'Article'}
                    </span>
                  </div>

                  <div className="p-6 flex flex-col flex-grow justify-between space-y-4">
                    <div className="space-y-2">
                      <span className="text-[11px] font-semibold text-gray-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-brand-600" />
                        {article.readTime || '3 min read'}
                      </span>
                      <h3 className="text-lg font-extrabold text-gray-900 group-hover:text-brand-600 transition-colors line-clamp-2 leading-snug">
                        {article.title}
                      </h3>
                      <p className="text-gray-600 text-xs sm:text-sm line-clamp-2 leading-relaxed">
                        {article.excerpt}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500 font-medium">
                      <span className="flex items-center gap-1 font-bold text-gray-700">
                        <User className="w-3 h-3 text-brand-600" />
                        {article.authorV2?.name || 'Rupa Editorial'}
                      </span>
                      <span className="text-brand-600 font-extrabold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                        Read Article <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Newsletter Subscription Box */}
        <div className="mt-16 bg-gradient-to-r from-gray-900 via-brand-dark to-gray-900 text-white rounded-3xl p-8 sm:p-12 text-center max-w-4xl mx-auto shadow-2xl relative overflow-hidden">
          <div className="max-w-xl mx-auto space-y-4">
            <span className="inline-flex items-center gap-1.5 bg-brand-500/20 text-brand-300 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-brand-500/30">
              <Mail className="w-3.5 h-3.5 text-brand-400" />
              Rupa Journal Weekly
            </span>
            <h3 className="text-2xl sm:text-3xl font-black">Get Fabric Care & Fitting Tips Direct to Your Inbox</h3>
            <p className="text-xs sm:text-sm text-gray-300">
              Join 15,000+ readers for weekly thermal layering guides, exclusive store discount codes, and new collection launches.
            </p>

            {subscribed ? (
              <div className="bg-emerald-500/20 text-emerald-300 p-4 rounded-2xl border border-emerald-500/30 font-bold text-sm">
                🎉 Thank you for subscribing! Check your inbox soon for exclusive updates.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto pt-2">
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Enter your email address..."
                  className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-full text-sm text-white placeholder-gray-400 focus:outline-none focus:bg-white focus:text-gray-900 focus:placeholder-gray-400 transition-all"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-full text-sm shadow-md transition-colors flex-shrink-0"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

