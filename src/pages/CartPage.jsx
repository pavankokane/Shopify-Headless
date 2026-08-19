import React, { useState } from 'react';
import { Link } from 'react-router';
import { useCart } from '../context/CartContext';
import { Trash2, ShoppingBag, Tag, Check, X } from 'lucide-react';

export default function CartPage() {
  const { 
    cart, 
    loading, 
    appliedCoupon, 
    updateQuantity, 
    removeFromCart, 
    applyCoupon, 
    removeCoupon, 
    checkout 
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState(null);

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

  const formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  });

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    const res = await applyCoupon(couponInput);
    setCouponMsg(res);
    if (res.success) setCouponInput('');
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-24 px-4 sm:px-6 lg:px-0 animate-fade-in-up">
        <div className="text-center bg-white p-12 rounded-3xl shadow-sm border border-gray-100">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-brand-50 mb-6">
            <ShoppingBag className="h-10 w-10 text-brand-500" />
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-900">
            Your cart is empty
          </h1>
          <p className="mt-4 text-lg text-gray-500 max-w-md mx-auto">
            Looks like you haven't added anything yet. Discover our latest collections.
          </p>
          <div className="mt-10">
            <Link
              to="/collections"
              className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-medium rounded-full text-white bg-brand-600 hover:bg-brand-700 hover:shadow-lg transition-all transform hover:-translate-y-1"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pt-16 pb-24 px-4 sm:px-6 lg:px-8 2xl:max-w-full 2xl:px-[5%] animate-fade-in">
      <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl mb-4">
        Shopping Cart
      </h1>
      <div className="mt-8 lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start xl:gap-x-16">
        <section aria-labelledby="cart-heading" className="lg:col-span-7">
          <h2 id="cart-heading" className="sr-only">
            Items in your shopping cart
          </h2>

          <ul role="list" className="divide-y divide-gray-200">
            {cart.map((item) => (
              <li key={item.id} className="py-8 flex bg-white p-6 rounded-2xl shadow-sm mb-4 border border-gray-100 hover:shadow-md transition-shadow">
                <div className="flex-shrink-0 relative overflow-hidden rounded-xl">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-28 h-36 object-center object-cover sm:w-32 sm:h-40 hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="ml-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <h4 className="text-lg font-medium">
                        <Link
                          to={`/products/${item.handle}`}
                          className="text-gray-900 hover:text-brand-600 transition-colors"
                        >
                          {item.title}
                        </Link>
                      </h4>
                      <p className="ml-4 text-lg font-bold text-gray-900">
                        {formatter.format(parseFloat(item.price) * item.quantity)}
                      </p>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">
                      {formatter.format(parseFloat(item.price))} each
                    </p>
                  </div>

                  <div className="mt-4 flex-1 flex items-end justify-between">
                    <div className="flex items-center space-x-3">
                      <label htmlFor={`quantity-${item.id}`} className="sr-only">
                        Quantity, {item.quantity}
                      </label>
                      <select
                        id={`quantity-${item.id}`}
                        name={`quantity-${item.id}`}
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
                        className="rounded-lg border-gray-300 py-2 pl-3 pr-8 text-base font-medium text-gray-700 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 sm:text-sm bg-gray-50 hover:bg-gray-100 transition-colors"
                      >
                        {[...Array(10)].map((_, i) => (
                          <option key={i + 1} value={i + 1}>
                            {i + 1}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      className="text-sm font-medium text-gray-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50"
                      onClick={() => removeFromCart(item.id)}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="summary-heading"
          className="mt-16 bg-white rounded-3xl shadow-xl border border-gray-100 p-6 sm:p-8 lg:mt-0 lg:col-span-5 sticky top-28 space-y-6"
        >
          <h2 id="summary-heading" className="text-2xl font-bold text-gray-900 border-b border-gray-100 pb-4">
            Order Summary
          </h2>

          {/* Coupon Code Section */}
          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200/80 space-y-3">
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon code (e.g. RUPA10)"
                  className="w-full pl-9 pr-3 py-2.5 text-xs uppercase font-bold bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-brand-500 shadow-sm"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-gray-900 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
              >
                Apply
              </button>
            </form>

            {appliedCoupon && (
              <div className="flex items-center justify-between bg-emerald-50 text-emerald-800 px-3 py-2 rounded-xl text-xs font-semibold border border-emerald-200/60">
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  Code <strong>{appliedCoupon.code}</strong> applied ({appliedCoupon.description})
                </span>
                <button onClick={removeCoupon} className="text-gray-400 hover:text-red-500">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {couponMsg && !appliedCoupon && (
              <p className={`text-xs font-semibold px-1 ${couponMsg.success ? 'text-emerald-600' : 'text-red-500'}`}>
                {couponMsg.message}
              </p>
            )}
          </div>

          <dl className="space-y-4">
            <div className="flex items-center justify-between">
              <dt className="text-base text-gray-600">Subtotal</dt>
              <dd className="text-base font-medium text-gray-900">{formatter.format(subtotal)}</dd>
            </div>
            {appliedCoupon && (
              <div className="flex items-center justify-between text-emerald-600">
                <dt className="text-base font-medium">Discount ({appliedCoupon.code} - {discountPercentText})</dt>
                <dd className="text-base font-bold">-{formatter.format(discountAmount)}</dd>
              </div>
            )}
            <div className="flex items-center justify-between">
              <dt className="text-base text-gray-600">Delivery Charges</dt>
              <dd className={shippingFee === 0 ? "text-base font-bold text-emerald-600" : "text-base font-medium text-gray-900"}>
                {shippingFee === 0 ? "FREE" : formatter.format(shippingFee)}
              </dd>
            </div>
            <div className="border-t border-gray-200 pt-6 mt-6 flex items-center justify-between">
              <dt className="text-xl font-extrabold text-gray-900">Total</dt>
              <dd className="text-xl font-extrabold text-brand-600">{formatter.format(total)}</dd>
            </div>
          </dl>

          <div>
            <button
              type="button"
              onClick={(e) => checkout(e)}
              disabled={loading}
              className="w-full flex justify-center items-center bg-gradient-to-r from-brand-600 via-red-600 to-brand-700 border border-brand-500/30 rounded-2xl shadow-xl py-4 px-6 text-lg font-black text-white hover:from-brand-700 hover:to-red-700 hover:shadow-2xl focus:outline-none disabled:opacity-50 transition-all transform hover:-translate-y-1 active:scale-95"
            >
              {loading ? (
                <div className="flex items-center gap-3">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  <span>Connecting to Shopify...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span>Proceed to Checkout</span>
                </div>
              )}
            </button>
          </div>
          
          <div className="text-center text-sm text-gray-500 flex items-center justify-center">
            <svg className="w-5 h-5 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
            Secure checkout provided by Shopify
          </div>
        </section>
      </div>
    </div>
  );
}
