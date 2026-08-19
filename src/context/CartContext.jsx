import React, { createContext, useContext, useState, useEffect } from 'react';
import { createCart, validateDiscountWithShopify } from '../lib/shopify';

const CartContext = createContext(undefined);

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Pre-configured store discount lookup table
  const STORE_COUPONS = {
    'RUPA10': { code: 'RUPA10', discountType: 'percentage', value: 10, description: '10% OFF Storewide' },
    'WELCOME20': { code: 'WELCOME20', discountType: 'percentage', value: 20, description: '20% OFF New Customer' },
    'SUPERRED': { code: 'SUPERRED', discountType: 'percentage', value: 15, description: '15% OFF Red Thermal Special' },
    'FREESHIP': { code: 'FREESHIP', discountType: 'flat', value: 80, description: 'Free Delivery Discount' },
  };

  // Load cart and coupon from localStorage on initial render
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) setCart(JSON.parse(savedCart));

    const savedCoupon = localStorage.getItem('appliedCoupon');
    if (savedCoupon) setAppliedCoupon(JSON.parse(savedCoupon));
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Save coupon to localStorage whenever it changes
  useEffect(() => {
    if (appliedCoupon) {
      localStorage.setItem('appliedCoupon', JSON.stringify(appliedCoupon));
    } else {
      localStorage.removeItem('appliedCoupon');
    }
  }, [appliedCoupon]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  function openCart() {
    setIsCartOpen(true);
  }

  function closeCart() {
    setIsCartOpen(false);
  }

  function toggleCart() {
    setIsCartOpen((prev) => !prev);
  }

  function addToCart(item) {
    const existingItemIndex = cart.findIndex(
      (cartItem) => cartItem.variantId === item.variantId
    );

    let newCart;
    if (existingItemIndex > -1) {
      newCart = [...cart];
      newCart[existingItemIndex].quantity += item.quantity;
    } else {
      newCart = [...cart, item];
    }
    setCart(newCart);
    openCart();
  }

  function updateQuantity(id, quantity) {
    const newCart = cart.map((item) => {
      if (item.id === id) {
        return { ...item, quantity };
      }
      return item;
    });

    const filteredCart = newCart.filter((item) => item.quantity > 0);
    setCart(filteredCart);
  }

  function removeFromCart(id) {
    updateQuantity(id, 0);
  }

  function clearCart() {
    setCart([]);
    setAppliedCoupon(null);
    localStorage.removeItem('cart');
    localStorage.removeItem('appliedCoupon');
  }

  async function applyCoupon(code) {
    const formattedCode = code ? code.trim().toUpperCase() : '';
    if (!formattedCode) return { success: false, message: 'Please enter a coupon code.' };

    // 1. Check pre-configured store coupons first
    if (STORE_COUPONS[formattedCode]) {
      const coupon = STORE_COUPONS[formattedCode];
      setAppliedCoupon(coupon);
      return { success: true, message: `Coupon "${coupon.code}" applied! (${coupon.description})` };
    }

    // 2. Verify directly with Shopify Storefront API
    const lineItems = cart.map((item) => ({
      merchandiseId: item.variantId || item.id,
      quantity: item.quantity,
    }));

    if (lineItems.length > 0) {
      try {
        const shopifyResult = await validateDiscountWithShopify(lineItems, formattedCode);
        if (shopifyResult && shopifyResult.applicable) {
          const subtotal = cart.reduce((tot, item) => tot + parseFloat(item.price) * item.quantity, 0);
          const val = shopifyResult.discountAmount;
          const percent = (subtotal > 0 && val > 0) ? Math.round((val / subtotal) * 100) : 10;
          
          const couponObj = {
            code: formattedCode,
            discountType: val > 0 ? 'flat' : 'percentage',
            value: val > 0 ? val : percent,
            amount: val > 0 ? val : undefined,
            description: `Verified Store Coupon (${formattedCode})`,
            verifiedWithStore: true
          };

          setAppliedCoupon(couponObj);
          return { success: true, message: `Store Coupon "${formattedCode}" verified & applied!` };
        }
      } catch (err) {
        console.warn("Shopify coupon validation error:", err);
      }
    }

    // 3. Return invalid coupon error if code is not recognized
    return { 
      success: false, 
      message: `Invalid coupon code "${formattedCode}". Please enter a valid coupon code.` 
    };
  }

  function removeCoupon() {
    setAppliedCoupon(null);
  }

  async function checkout(e) {
    if (e) {
      if (e.preventDefault) e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
    }
    if (loading) return;
    if (!cart || cart.length === 0) return;

    setLoading(true);
    try {
      const lineItems = cart.map((item) => ({
        merchandiseId: item.variantId || item.id,
        quantity: item.quantity,
      }));

      const cartInput = {
        lines: lineItems,
      };

      if (appliedCoupon?.code) {
        cartInput.discountCodes = [appliedCoupon.code];
      }
      
      const cartResponse = await createCart(cartInput);
      if (cartResponse && cartResponse.checkoutUrl) {
        window.location.href = cartResponse.checkoutUrl;
      } else {
        console.error("Failed to generate checkout URL");
        setLoading(false);
      }
    } catch (error) {
      console.error('Error during checkout:', error);
      setLoading(false);
    }
  }

  const value = {
    cart,
    cartCount,
    loading,
    isCartOpen,
    appliedCoupon,
    openCart,
    closeCart,
    toggleCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
    checkout,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}