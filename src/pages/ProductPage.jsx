import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import { getProductByHandle } from "../lib/shopify";
import { useCart } from "../context/CartContext";
import { ShoppingCart } from "lucide-react";
import { convertSchemaToHtml } from "@thebeyondgroup/shopify-rich-text-renderer";

export default function ProductPage() {
  const { handle } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addingToCart, setAddingToCart] = useState(false);
  const [activeImage, setActiveImage] = useState("");
  const [activeTab, setActiveTab] = useState("description");

  const { addToCart } = useCart();

  useEffect(() => {
    async function fetchProduct() {
      if (!handle) return;

      try {
        setLoading(true);
        const productData = await getProductByHandle(handle);
        setProduct(productData);

        // Set default selected options (first value of each option)
        const defaultOptions = {};
        productData.options.forEach((option) => {
          defaultOptions[option.name] = option.values[0];
        });
        setSelectedOptions(defaultOptions);

        // Set default variant
        if (productData.variants.edges.length > 0) {
          setSelectedVariant(productData.variants.edges[0].node);
        }

        // Set default active image
        if (productData.images.edges.length > 0) {
          setActiveImage(productData.images.edges[0].node.url);
        }
      } catch (err) {
        console.error("Error fetching product:", err);
        setError("Failed to load product. Please try again later.");
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [handle]);

  // Find the right variant when options change
  useEffect(() => {
    if (!product) return;

    // Find variant that matches all selected options
    const matchedVariant = product.variants.edges.find((edge) => {
      const variant = edge.node;
      return variant.selectedOptions.every(
        (option) => selectedOptions[option.name] === option.value
      );
    });

    if (matchedVariant) {
      setSelectedVariant(matchedVariant.node);
    }
  }, [selectedOptions, product]);

  function handleOptionChange(optionName, value) {
    setSelectedOptions((prev) => ({
      ...prev,
      [optionName]: value,
    }));
  }

  const [buyingNow, setBuyingNow] = useState(false);

  async function handleAddToCart() {
    if (!selectedVariant) return;

    setAddingToCart(true);
    try {
      const item = {
        id: selectedVariant.id,
        variantId: selectedVariant.id,
        title: product.title,
        handle: product.handle,
        image: product.images.edges[0]?.node.url || "",
        price: selectedVariant.price.amount,
        quantity: quantity,
      };

      await addToCart(item);
    } catch (err) {
      console.error("Error adding to cart:", err);
    } finally {
      setAddingToCart(false);
    }
  }

  async function handleBuyNow() {
    if (!selectedVariant) return;

    setBuyingNow(true);
    try {
      const lineItems = [{
        merchandiseId: selectedVariant.id,
        quantity: quantity,
      }];
      const cartResponse = await createCart(lineItems);
      if (cartResponse && cartResponse.checkoutUrl) {
        window.location.href = cartResponse.checkoutUrl;
      } else {
        console.error("Failed to generate direct checkout URL");
      }
    } catch (err) {
      console.error("Error during Buy Now:", err);
    } finally {
      setBuyingNow(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-brand-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
        <p className="text-gray-700">{error}</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Product Not Found
        </h2>
        <p className="text-gray-700 mb-8">
          The product you're looking for doesn't exist.
        </p>
        <Link
          to="/collections"
          className="inline-block bg-red-600 py-2 px-4 border border-transparent rounded-md text-base font-medium text-white hover:bg-red-700"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  const formatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: selectedVariant?.price.currencyCode || "INR",
    maximumFractionDigits: 0,
  });

  // Calculate dynamic variant prices and discount percentage
  const variantPrice = selectedVariant ? parseFloat(selectedVariant.price.amount) : 0;
  const variantCompareAtPrice = selectedVariant?.compareAtPrice?.amount 
    ? parseFloat(selectedVariant.compareAtPrice.amount) 
    : null;

  const hasVariantDiscount = Boolean(variantCompareAtPrice && variantCompareAtPrice > variantPrice);
  const variantDiscountPercent = hasVariantDiscount && variantCompareAtPrice > 0
    ? Math.round(((variantCompareAtPrice - variantPrice) / variantCompareAtPrice) * 100)
    : 0;

  const productDetails = product?.metafields?.find(
    (metafield) => metafield.key === "product_details"
  )?.value;
  const productDetailsHTML = convertSchemaToHtml(productDetails);
  const productCare = product?.metafields?.find(
    (metafield) => metafield.key === "product_care"
  )?.value;
  const productCareHTML = convertSchemaToHtml(productCare);
  const brand = product?.metafields?.find(
    (metafield) => metafield.key === "brand"
  )?.value;
  const age_group = product?.metafields?.find(
    (metafield) => metafield.key === "age_group"
  )?.value;
  const gender = product?.metafields?.find(
    (metafield) => metafield.key === "gender"
  )?.value;
  const genderMetaObjects = {
    "gid://shopify/Metaobject/82952585273": "Male",
    "gid://shopify/Metaobject/82952618041": "Female",
    "gid://shopify/Metaobject/82953175097": "Unisex",
  };

  let genderLables;

  if (gender?.length > 2) {
    const gender_string = gender?.replace(/\[|\]|"/g, "");
    const genderArray = gender_string.split(",");
    genderLables = genderArray.map((item) => {
      return genderMetaObjects[item];
    });
  } else {
    genderLables = false;
  }

  return (
    <div className="bg-gray-50/60 pb-20 animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 2xl:max-w-full 2xl:px-[5%]">
        
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs font-bold text-gray-500 mb-6 flex-wrap">
          <Link to="/" className="hover:text-brand-600 transition-colors">Home</Link>
          <span className="text-gray-300">/</span>
          <Link to="/collections" className="hover:text-brand-600 transition-colors">Collections</Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-900 font-extrabold truncate max-w-xs">{product.title}</span>
        </nav>

        <div className="lg:grid lg:grid-cols-12 lg:gap-x-10 xl:gap-x-12 bg-white p-6 sm:p-10 rounded-3xl shadow-xl border border-gray-100 items-start">
          
          {/* Product Gallery (Left Side - 6 cols with enlarged sideways thumbnails) */}
          <div className="lg:col-span-6 w-full">
            <div className="flex flex-col-reverse sm:flex-row gap-4 items-start">
              
              {/* Sideways Thumbnail Column (Left - Bigger Thumbnails, Zero Clipping) */}
              {product.images.edges.length > 1 && (
                <div className="flex sm:flex-col gap-3 max-h-[580px] overflow-x-auto sm:overflow-y-auto custom-scrollbar p-2 flex-shrink-0 w-full sm:w-auto justify-start">
                  {product.images.edges.map((edge, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`w-20 h-20 sm:w-22 sm:h-22 rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 border p-1 bg-gray-50 flex-shrink-0 flex items-center justify-center ${
                        activeImage === edge.node.url
                          ? "ring-2 ring-brand-600 border-brand-600 shadow-md ring-offset-2 ring-offset-white"
                          : "border-gray-200 opacity-75 hover:opacity-100 hover:border-gray-400"
                      }`}
                      onClick={() => setActiveImage(edge.node.url)}
                    >
                      <img
                        loading="lazy"
                        src={edge.node.url}
                        alt={edge.node.altText || `Thumbnail ${idx + 1}`}
                        className="w-full h-full max-w-full max-h-full object-contain object-center"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Main Product Image Container (Enlarged) */}
              <div className="flex-1 relative aspect-square sm:aspect-[4/5] max-h-[580px] w-full rounded-3xl overflow-hidden bg-gray-50/80 border border-gray-100 shadow-sm flex items-center justify-center">
                
                {/* Sale / Discount Badge */}
                {hasVariantDiscount && variantDiscountPercent > 0 ? (
                  <div className="absolute top-4 left-4 z-10">
                    <span className="bg-gradient-to-r from-red-600 to-brand-700 text-white text-xs font-black uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-md border border-white/20 flex items-center gap-1">
                      <span>🔥</span>
                      <span>SAVE {variantDiscountPercent}% OFF</span>
                    </span>
                  </div>
                ) : null}

                {/* Main Product Image (No Hover Zoom) */}
                <img
                  src={activeImage}
                  alt={product.title}
                  className="w-full h-full max-h-[560px] object-contain object-center p-3"
                />
              </div>

            </div>
          </div>

          {/* Product Info & Purchase Form (Right Side - 6 cols) */}
          <div className="mt-8 lg:mt-0 lg:col-span-6 flex flex-col justify-between">
            <div className="space-y-5">
              
              {/* Availability & Brand Tags */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-black border border-emerald-200/60">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  In Stock & Ready to Ship
                </span>
                {brand && (
                  <span className="px-3.5 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-extrabold uppercase tracking-wider">
                    {brand}
                  </span>
                )}
              </div>

              {/* Title */}
              <div>
                <h1 className="text-2xl sm:text-3xl xl:text-4xl font-black tracking-tight text-gray-900 leading-tight">
                  {product.title}
                </h1>
              </div>

              {/* Dynamic Price & Discounts */}
              <div className="pt-2 border-b border-gray-100 pb-5">
                <div className="flex items-baseline gap-3.5 flex-wrap">
                  <span className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight">
                    {selectedVariant && formatter.format(variantPrice)}
                  </span>
                  {hasVariantDiscount ? (
                    <>
                      <span className="text-xl text-gray-400 line-through font-extrabold">
                        {formatter.format(variantCompareAtPrice)}
                      </span>
                      <span className="bg-red-50 text-red-700 border border-red-200 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
                        {variantDiscountPercent}% OFF
                      </span>
                    </>
                  ) : null}
                </div>
                <p className="text-xs font-semibold text-gray-400 mt-1">Inclusive of all taxes & free shipping across India</p>
              </div>

              {/* Short HTML Description */}
              {product.descriptionHtml && (
                <div
                  className="text-sm text-gray-600 leading-relaxed font-medium line-clamp-3"
                  dangerouslySetInnerHTML={{
                    __html: product.descriptionHtml,
                  }}
                />
              )}

              {/* Variant Selectors */}
              <div className="space-y-4 pt-2">
                {product.options.map((option) => (
                  <div key={option.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase text-gray-500 tracking-wider">
                        Select {option.name}: <span className="text-brand-600 font-black ml-1">{selectedOptions[option.name]}</span>
                      </span>
                    </div>
                    <div className="flex items-center flex-wrap gap-2.5">
                      {option.values.map((value) => {
                        const isSelected = selectedOptions[option.name] === value;
                        return (
                          <button
                            key={value}
                            type="button"
                            className={`
                              px-5 py-2.5 text-xs font-black rounded-2xl transition-all duration-200 border shadow-sm
                              ${
                                isSelected
                                  ? "bg-gray-900 text-white border-gray-900 shadow-md transform scale-105"
                                  : "bg-white border-gray-200 text-gray-800 hover:border-brand-500 hover:text-brand-600"
                              }
                            `}
                            onClick={() => handleOptionChange(option.name, value)}
                          >
                            {value}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quantity Selector */}
              <div className="pt-2 flex items-center gap-4">
                <span className="text-xs font-black uppercase text-gray-500 tracking-wider">Quantity</span>
                <div className="flex items-center bg-gray-50 rounded-2xl border border-gray-200 p-1 shadow-inner">
                  <button
                    type="button"
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-gray-700 hover:bg-white hover:shadow-sm font-black transition-all"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    -
                  </button>
                  <span className="w-10 text-center text-gray-900 font-black text-sm">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-gray-700 hover:bg-white hover:shadow-sm font-black transition-all"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Action CTA Buttons */}
              <div className="pt-4 flex flex-col sm:flex-row gap-3.5">
                <button
                  type="button"
                  className="flex-1 bg-white border-2 border-brand-600 rounded-2xl py-3.5 px-6 flex items-center justify-center text-sm font-black text-brand-600 hover:bg-brand-50 shadow-md focus:outline-none disabled:opacity-50 transition-all transform hover:-translate-y-0.5 active:scale-95"
                  onClick={handleAddToCart}
                  disabled={addingToCart || buyingNow || !selectedVariant?.availableForSale}
                >
                  {addingToCart ? (
                    <span className="flex items-center gap-2">
                      <div className="animate-spin h-4 w-4 border-2 border-brand-600 border-t-transparent rounded-full"></div>
                      Adding...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <ShoppingCart className="h-4 w-4" />
                      {selectedVariant?.availableForSale ? "Add to Cart" : "Out of Stock"}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  className="flex-1 bg-gradient-to-r from-brand-600 via-red-600 to-brand-700 border border-brand-500/30 rounded-2xl py-3.5 px-6 flex items-center justify-center text-sm font-black text-white hover:from-brand-700 hover:to-red-700 shadow-xl shadow-brand-500/20 focus:outline-none disabled:opacity-50 transition-all transform hover:-translate-y-0.5 active:scale-95"
                  onClick={handleBuyNow}
                  disabled={addingToCart || buyingNow || !selectedVariant?.availableForSale}
                >
                  {buyingNow ? (
                    <span className="flex items-center gap-2">
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                      Connecting...
                    </span>
                  ) : (
                    <span>⚡ Buy Now</span>
                  )}
                </button>
              </div>

              {/* Trust Features Bar */}
              <div className="pt-6 grid grid-cols-2 gap-3">
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 border border-gray-100">
                  <span className="text-lg">🚚</span>
                  <div className="text-[11px]">
                    <p className="font-extrabold text-gray-900">Free Express Shipping</p>
                    <p className="text-gray-500">Fast delivery across India</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 border border-gray-100">
                  <span className="text-lg">🛡️</span>
                  <div className="text-[11px]">
                    <p className="font-extrabold text-gray-900">100% Original</p>
                    <p className="text-gray-500">Official Rupa Quality</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Detailed Product Tabs Section */}
        <div className="mt-10 bg-white rounded-3xl shadow-lg border border-gray-100 p-6 md:p-10">
          <div className="flex flex-wrap border-b border-gray-100 gap-2">
            {[
              { id: "description", label: "Product Description" },
              { id: "more-info", label: "Specifications" },
              { id: "care", label: "Care Instructions" },
              { id: "customer-care", label: "Support & Warranty" },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`py-3.5 px-6 text-sm font-extrabold transition-all relative rounded-t-2xl ${
                  activeTab === tab.id
                    ? "text-brand-600 bg-brand-50/60"
                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-brand-600"></span>
                )}
              </button>
            ))}
          </div>

          <div className="mt-8">
            {activeTab === "description" && (
              <div className="prose prose-brand max-w-none text-gray-700 leading-relaxed font-medium">
                <div dangerouslySetInnerHTML={{ __html: productDetailsHTML || product.descriptionHtml }} />
              </div>
            )}

            {activeTab === "more-info" && (
              <div className="bg-gray-50/80 rounded-2xl p-6 border border-gray-100">
                <table className="w-full text-sm text-gray-800">
                  <tbody className="divide-y divide-gray-200/80">
                    {brand && (
                      <tr className="flex py-3">
                        <td className="w-1/3 font-black text-gray-900">Brand</td>
                        <td className="w-2/3 font-semibold">{brand}</td>
                      </tr>
                    )}
                    <tr className="flex py-3">
                      <td className="w-1/3 font-black text-gray-900">Manufacturer</td>
                      <td className="w-2/3 font-semibold">Rupa & Company Ltd.</td>
                    </tr>
                    {product.productType && (
                      <tr className="flex py-3">
                        <td className="w-1/3 font-black text-gray-900">Category</td>
                        <td className="w-2/3 font-semibold">{product.productType}</td>
                      </tr>
                    )}
                    {genderLables && (
                      <tr className="flex py-3">
                        <td className="w-1/3 font-black text-gray-900">Gender</td>
                        <td className="w-2/3 font-semibold">{genderLables.join(", ")}</td>
                      </tr>
                    )}
                    {age_group && age_group !== "undefined" && (
                      <tr className="flex py-3">
                        <td className="w-1/3 font-black text-gray-900">Age Group</td>
                        <td className="w-2/3 font-semibold">{age_group}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === "care" && (
              <div className="prose prose-brand max-w-none text-gray-700 leading-relaxed font-medium">
                <div dangerouslySetInnerHTML={{ __html: productCareHTML || "<p>Hand wash or gentle machine wash in cold water. Do not bleach. Line dry in shade.</p>" }} />
              </div>
            )}

            {activeTab === "customer-care" && (
              <div className="bg-gray-50/80 rounded-2xl p-6 text-gray-700 text-sm space-y-4 border border-gray-100">
                <p className="font-black text-gray-900">Customer Support & Assistance:</p>
                <div className="flex items-center space-x-3">
                  <span className="p-2 rounded-xl bg-white text-brand-600 shadow-sm">✉️</span>
                  <span>
                    Email Support:{" "}
                    <a href="mailto:customer.care@rupa.co.in" className="text-brand-600 font-extrabold hover:underline">
                      customer.care@rupa.co.in
                    </a>
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="p-2 rounded-xl bg-white text-brand-600 shadow-sm">📞</span>
                  <span>
                    Toll-Free Helpline:{" "}
                    <a href="tel:18001235001" className="text-brand-600 font-extrabold hover:underline">
                      1800 1235 001
                    </a>
                    {" "} (Mon - Sat: 10:00 AM - 7:00 PM)
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
