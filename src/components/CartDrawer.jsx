import React, { useState } from 'react';
import { Link } from 'react-router';
import { useCart } from '../context/CartContext';
import { X, Trash2, ShoppingBag, ArrowRight, ShieldCheck, Truck, Tag, Check } from 'lucide-react';

export default function CartDrawer() {
  const { 
    cart, 
    cartCount, 
    loading, 
    isCartOpen, 
    appliedCoupon,
    closeCart, 
    updateQuantity, 
    removeFromCart, 
    applyCoupon,
    removeCoupon,
    checkout 
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState(null);

  if (!isCartOpen) return null;

  const subtotal = cart.reduce((total, item) => {
    return total + parseFloat(item.price) * item.quantity;
  }, 0);

  // Calculate discount if coupon applied
  let discountAmount = 0;
  let discountPercentText = '';
  if (appliedCoupon) {
    if (appliedCoupon.amount) {
      discountAmount = appliedCoupon.amount;
      discountPercentText = `${appliedCoupon.value}% OFF`;
    } else if (appliedCoupon.discountType === 'percentage') {
      discountAmount = (subtotal * appliedCoupon.value) / 100;
      discountPercentText = `${appliedCoupon.value}% OFF`;
    } else if (appliedCoupon.discountType === 'flat') {
      discountAmount = appliedCoupon.value;
      discountPercentText = `Flat ₹${appliedCoupon.value} OFF`;
    } else {
      discountAmount = (subtotal * 10) / 100;
      discountPercentText = '10% OFF';
    }
  }

  // Delivery charge logic: free for orders >= ₹499, otherwise ₹80
  const freeShippingThreshold = 499;
  const shippingFee = (subtotal === 0 || subtotal >= freeShippingThreshold) ? 0 : 80;
  const total = Math.max(0, subtotal - discountAmount + shippingFee);

  const freeShippingProgress = Math.min(100, (subtotal / freeShippingThreshold) * 100);
  const remainingForFreeShipping = freeShippingThreshold - subtotal;

  const formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  });

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    const res = await applyCoupon(couponInput);
    setCouponMsg(res);
    if (res.success) setCouponInput('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fade-in">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col transform transition-transform ease-in-out duration-300">
          
          {/* Header */}
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <div className="flex items-center space-x-3">
              <ShoppingBag className="w-5 h-5 text-brand-600" />
              <h2 className="text-lg font-bold text-gray-900">Your Cart ({cartCount})</h2>
            </div>
            <button
              onClick={closeCart}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Bar */}
          <div className="bg-brand-50/60 p-4 border-b border-brand-100/50">
            <div className="flex items-center justify-between text-xs font-semibold text-gray-800 mb-1.5">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-brand-600" />
                {remainingForFreeShipping <= 0 
                  ? "🎉 You unlocked FREE Express Shipping!" 
                  : `Add ${formatter.format(remainingForFreeShipping)} more for FREE Express Shipping`}
              </span>
              <span>{Math.round(freeShippingProgress)}%</span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-brand-500 to-brand-600 transition-all duration-500 rounded-full"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>

          {/* Cart Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <ShoppingBag className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Your cart is empty</h3>
                <p className="text-sm text-gray-500 mt-1 max-w-xs">
                  Discover our latest collections and find comfortable essentials.
                </p>
                <button
                  onClick={closeCart}
                  className="mt-6 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-full text-sm font-bold shadow-md transition-all"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {cart.map((item) => (
                  <li key={item.id} className="py-4 flex space-x-4">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-20 h-24 rounded-xl object-cover border border-gray-100 flex-shrink-0 bg-gray-50"
                    />
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start">
                          <h4 className="text-xs sm:text-sm font-bold text-gray-900 line-clamp-2">
                            {item.title}
                          </h4>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-gray-400 hover:text-red-500 p-1 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatter.format(parseFloat(item.price))} each
                        </p>
                      </div>

                      <div className="flex justify-between items-center mt-3">
                        <div className="flex items-center border border-gray-200 rounded-full bg-gray-50 p-0.5">
                          <button
                            onClick={() => updateQuantity(item.id, Math.max(0, item.quantity - 1))}
                            className="w-6 h-6 rounded-full flex items-center justify-center text-gray-600 hover:bg-white text-xs font-bold transition-colors"
                          >
                            -
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-gray-900">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-6 h-6 rounded-full flex items-center justify-center text-gray-600 hover:bg-white text-xs font-bold transition-colors"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-sm font-extrabold text-gray-900">
                          {formatter.format(parseFloat(item.price) * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Cart Footer & Coupon Section */}
          {cart.length > 0 && (
            <div className="p-6 border-t border-gray-100 bg-gray-50/50 space-y-4">
              
              {/* Coupon Code Input */}
              <div className="bg-white p-3 rounded-2xl border border-gray-200/80 space-y-2">
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code (e.g. RUPA10)"
                      className="w-full pl-9 pr-3 py-2 text-xs uppercase font-bold bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gray-900 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    Apply
                  </button>
                </form>

                {/* Applied Coupon Badge */}
                {appliedCoupon && (
                  <div className="flex items-center justify-between bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-xl text-xs font-semibold border border-emerald-200/60">
                    <span className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Code <strong>{appliedCoupon.code}</strong> applied
                    </span>
                    <button onClick={removeCoupon} className="text-gray-400 hover:text-red-500">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {couponMsg && !appliedCoupon && (
                  <p className={`text-[11px] font-semibold px-1 ${couponMsg.success ? 'text-emerald-600' : 'text-red-500'}`}>
                    {couponMsg.message}
                  </p>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-1.5 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900">{formatter.format(subtotal)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Discount ({appliedCoupon.code} - {discountPercentText})</span>
                    <span>-{formatter.format(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-xs">
                  <span>Delivery Charges</span>
                  <span className={shippingFee === 0 ? "text-emerald-600 font-bold" : "font-semibold text-gray-900"}>
                    {shippingFee === 0 ? "FREE" : formatter.format(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-base font-extrabold text-gray-900 pt-2 border-t border-gray-200/60">
                  <span>Total</span>
                  <span className="text-lg text-brand-600">{formatter.format(total)}</span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={(e) => checkout(e)}
                  disabled={loading}
                  className="w-full py-4 px-6 bg-brand-600 hover:bg-brand-700 text-white rounded-full text-base font-bold shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 transition-all transform hover:-translate-y-0.5"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                      <span>Redirecting to Shopify...</span>
                    </div>
                  ) : (
                    <>
                      <span>Proceed to Checkout</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
                <Link
                  to="/cart"
                  onClick={closeCart}
                  className="block text-center py-2 text-xs font-bold text-gray-600 hover:text-brand-600 transition-colors"
                >
                  View Full Cart Page
                </Link>
              </div>

              <div className="flex items-center justify-center gap-2 text-xs text-gray-400 pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>100% Encrypted & Safe Checkout</span>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
