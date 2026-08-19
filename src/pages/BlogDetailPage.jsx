import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { getArticleByHandle, getArticles } from '../lib/shopify';
import { ArrowLeft, Clock, User, Calendar, Share2, Check, ArrowRight, Sparkles, Bookmark, ShoppingBag, MessageSquare } from 'lucide-react';

export default function BlogDetailPage() {
  const { handle } = useParams();
  const [article, setArticle] = useState(null);
  const [relatedArticles, setRelatedArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function fetchArticle() {
      if (!handle) return;
      try {
        setLoading(true);
        const [currentArticle, allArticles] = await Promise.all([
          getArticleByHandle(handle),
          getArticles()
        ]);
        setArticle(currentArticle);
        setRelatedArticles(allArticles.filter(a => a.handle !== handle).slice(0, 3));
      } catch (err) {
        console.error("Failed to load article detail:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchArticle();
  }, [handle]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-brand-600"></div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="text-center py-24 px-4">
        <h2 className="text-3xl font-extrabold text-gray-900 mb-4">Article Not Found</h2>
        <p className="text-gray-500 text-sm mb-6">The blog post you're looking for might have been moved or removed.</p>
        <Link 
          to="/blogs" 
          className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-bold px-6 py-3 rounded-full text-sm shadow-md transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Lifestyle Journal</span>
        </Link>
      </div>
    );
  }

  const formattedDate = article.publishedAt 
    ? new Date(article.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : 'Recently Published';

  return (
    <div className="pb-24 animate-fade-in">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Breadcrumb & Navigation */}
        <div className="py-6 flex items-center justify-between border-b border-gray-100 mb-8">
          <Link
            to="/blogs"
            className="inline-flex items-center gap-2 text-xs font-extrabold text-gray-700 hover:text-brand-600 transition-colors bg-white px-4 py-2 rounded-full border border-gray-200 shadow-sm hover:shadow"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Journal</span>
          </Link>

          <div className="text-xs text-gray-400 font-medium hidden sm:flex items-center gap-2">
            <Link to="/" className="hover:text-gray-600">Home</Link>
            <span>/</span>
            <Link to="/blogs" className="hover:text-gray-600">Journal</Link>
            <span>/</span>
            <span className="text-gray-700 font-bold truncate max-w-[200px]">{article.category || 'Article'}</span>
          </div>
        </div>

        {/* Article Header Header */}
        <header className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 bg-brand-600 text-white text-xs font-extrabold px-3.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              {article.category || 'Article'}
            </span>
            <span className="text-xs text-gray-500 font-medium flex items-center gap-1.5 bg-gray-100 px-3 py-1 rounded-full">
              <Calendar className="w-3.5 h-3.5 text-brand-600" />
              {formattedDate}
            </span>
            <span className="text-xs text-gray-500 font-medium flex items-center gap-1.5 bg-gray-100 px-3 py-1 rounded-full">
              <Clock className="w-3.5 h-3.5 text-brand-600" />
              {article.readTime || '4 min read'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-[1.15]">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="text-lg sm:text-xl text-gray-600 leading-relaxed font-normal border-l-4 border-brand-500 pl-4 py-1 italic bg-brand-50/40 rounded-r-xl">
              {article.excerpt}
            </p>
          )}

          {/* Author info Bar & Share controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-y border-gray-100 py-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-brand-600 to-brand-700 text-white flex items-center justify-center font-black text-base shadow-md">
                {article.authorV2?.name?.[0] || 'R'}
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                  <span>{article.authorV2?.name || 'Rupa Editorial Team'}</span>
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full">Verified</span>
                </h4>
                <p className="text-xs text-gray-500">Fashion & Thermal Layering Expert</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 bg-white text-xs font-bold text-gray-700 hover:bg-brand-50 hover:text-brand-600 hover:border-brand-300 transition-all shadow-sm"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-600">Copied to Clipboard!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4 text-gray-500" />
                    <span>Share Story</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Featured Image */}
        {article.image?.url && (
          <div className="my-8 rounded-3xl overflow-hidden shadow-2xl border border-gray-100 aspect-[16/9] relative bg-gray-900">
            <img
              src={article.image.url}
              alt={article.image.altText || article.title}
              className="w-full h-full object-cover"
            />
            {article.image.altText && (
              <div className="absolute bottom-0 inset-x-0 bg-black/60 backdrop-blur-md text-white/80 text-xs px-4 py-2 text-center">
                {article.image.altText}
              </div>
            )}
          </div>
        )}

        {/* Main Article Content */}
        <article className="prose prose-lg prose-red max-w-none text-gray-800 leading-relaxed space-y-6 pt-2 font-normal">
          <div 
            className="article-body-content text-base sm:text-lg leading-relaxed text-gray-700"
            dangerouslySetInnerHTML={{ __html: article.contentHtml }} 
          />
        </article>

        {/* Contextual Product Store Banner inside Article */}
        <div className="my-12 bg-gradient-to-r from-gray-900 via-brand-dark to-gray-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6 border border-white/10">
          <div className="space-y-2 text-center sm:text-left">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-300 uppercase tracking-wider bg-brand-500/20 px-3 py-1 rounded-full border border-brand-500/30">
              <ShoppingBag className="w-3.5 h-3.5 text-brand-400" />
              Official Rupa Store
            </span>
            <h3 className="text-xl sm:text-2xl font-black">Upgrade Your Everyday Comfort</h3>
            <p className="text-xs sm:text-sm text-gray-300">
              Explore 100% combed cotton vests, thermals, and everyday innerwear with express delivery across India.
            </p>
          </div>

          <Link
            to="/collections"
            className="px-6 py-3.5 bg-brand-600 hover:bg-brand-500 text-white font-extrabold rounded-full text-xs uppercase tracking-wider shadow-lg transition-all transform hover:scale-105 flex-shrink-0 flex items-center gap-2"
          >
            <span>Shop Collections</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Related Articles Section */}
        {relatedArticles.length > 0 && (
          <div className="mt-16 pt-12 border-t border-gray-200">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-xs font-extrabold text-brand-600 uppercase tracking-widest">More Stories</span>
                <h3 className="text-2xl sm:text-3xl font-black text-gray-900 mt-1">Related Reads</h3>
              </div>
              <Link to="/blogs" className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1">
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/blogs/${rel.handle}`}
                  className="group bg-white p-5 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  <div className="aspect-[16/10] rounded-2xl overflow-hidden mb-4 bg-gray-100">
                    <img 
                      src={rel.image?.url} 
                      alt={rel.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                  </div>
                  <span className="text-[10px] font-extrabold text-brand-600 uppercase tracking-wider bg-brand-50 px-2.5 py-0.5 rounded-full inline-block mb-2">
                    {rel.category || 'Article'}
                  </span>
                  <h4 className="text-sm font-extrabold text-gray-900 group-hover:text-brand-600 line-clamp-2 transition-colors leading-snug">
                    {rel.title}
                  </h4>
                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400 font-medium">
                    <span>{rel.readTime || '3 min read'}</span>
                    <span className="text-brand-600 font-bold group-hover:translate-x-1 transition-transform flex items-center gap-0.5">
                      Read <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
