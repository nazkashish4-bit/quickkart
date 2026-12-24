import React, { useState, useMemo, useEffect } from 'react';
import { categories, products as initialProducts } from '../data/products';
import { useCart } from '../hooks/useCart';
import { useAddress } from '../hooks/useAddress';
import { getOrders, addOrder, getCoupon, setCoupon, clearCoupon } from '../utils/storage';
import { publishEvent, subscribeToEvents } from '../lib/realtimeStore';
import { ShoppingBag, Search, Clock, MapPin, ChevronRight, Plus, Minus, Check, Star, ShieldCheck, ArrowRight, User, LogOut } from 'lucide-react';

export default function CustomerApp({ currentRole, onRoleSwitch }) {
  const {
    cart,
    itemCount,
    subtotal,
    addToCart,
    incrementQuantity,
    decrementQuantity,
    getQuantity,
    clearCart,
  } = useCart();

  const { address, updateAddress } = useAddress();

  const [productsList, setProductsList] = useState(() => {
    const saved = localStorage.getItem("qk_products");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return initialProducts;
  });

  const [selectedCategory, setSelectedCategory] = useState(categories[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckout, setIsCheckout] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(null);

  useEffect(() => {
    const unsub = subscribeToEvents((event, payload) => {
      if (event === 'inventory_update' || event === 'catalog_update') {
        const saved = localStorage.getItem('qk_products');
        if (saved) setProductsList(JSON.parse(saved));
      }
    });
    return unsub;
  }, []);

  const displayedProducts = useMemo(() => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return productsList.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }
    return productsList.filter(p => p.category === selectedCategory);
  }, [searchQuery, selectedCategory, productsList]);

  const deliveryFee = subtotal >= 199 || subtotal === 0 ? 0 : 25;
  const handlingFee = subtotal > 0 ? 5 : 0;
  const grandTotal = subtotal + deliveryFee + handlingFee;

  const handlePlaceOrder = () => {
    const newOrder = {
      id: 'QK-' + Math.floor(1000 + Math.random() * 9000),
      customerName: address?.label || 'Rahul Sharma',
      address: address?.address || 'MG Road, Bangalore',
      items: cart.map(i => ({ name: i.name, quantity: i.quantity, price: i.price })),
      total: grandTotal,
      status: 'placed',
      paymentMode: 'UPI / Online',
      timestamp: Date.now(),
      handoverPin: Math.floor(1000 + Math.random() * 9000).toString()
    };
    addOrder(newOrder);
    setOrderPlaced(newOrder);
    clearCart();
  };

  return (
    <div className="min-h-screen bg-[#F4F6FB] flex flex-col font-sans select-none">
      {/* 1. Blinkit Sticky Top Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="text-2xl font-black text-[#F4F6FB] bg-[#F8CB46] px-3 py-1 rounded-xl shadow-xs tracking-tighter flex items-center gap-1">
              <span className="text-[#1C1C1C]">blink</span>
              <span className="bg-[#0C831F] text-white px-1.5 py-0.5 rounded-md text-lg">it</span>
            </div>
            <div className="hidden md:block border-l pl-4 border-gray-200">
              <div className="flex items-center gap-1 font-bold text-xs text-[#1C1C1C]">
                <Clock size={14} className="text-[#0C831F]" />
                <span>10 MINUTES DELIVERY</span>
              </div>
              <div className="flex items-center text-xs text-gray-500 font-medium truncate max-w-xs">
                <MapPin size={12} className="mr-1 text-gray-400" />
                <span>Home - Royale Residency, MG Road</span>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-xl relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Search 'milk', 'bread', 'chips'..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[#F4F6FB] border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:bg-white focus:border-[#0C831F] transition-all"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onRoleSwitch('rider')}
              className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-gray-700 bg-gray-100 px-3 py-2 rounded-xl hover:bg-gray-200"
            >
              Switch to Rider
            </button>
            <button
              onClick={() => onRoleSwitch('admin')}
              className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-white bg-[#1C1C1C] px-3 py-2 rounded-xl hover:bg-gray-800"
            >
              Admin Portal
            </button>
            <button
              onClick={() => onRoleSwitch(null)}
              className="p-2 text-gray-600 hover:text-red-600 rounded-xl bg-gray-100 hover:bg-red-50 transition-colors"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Body: Blinkit Split Layout */}
      <div className="flex-1 max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-4 p-4">
        {/* Left Sticky Category Rail */}
        <aside className="md:col-span-3 lg:col-span-2 hidden md:block">
          <div className="bg-white rounded-2xl p-3 shadow-xs border border-gray-100 sticky top-20 space-y-1.5 max-h-[calc(100vh-100px)] overflow-y-auto">
            <h2 className="text-xs font-black uppercase text-gray-400 px-2 pb-2">Categories</h2>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => { setSelectedCategory(cat.id); setSearchQuery(''); }}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl font-bold text-xs transition-all text-left ${
                  selectedCategory === cat.id && !searchQuery
                    ? 'bg-[#0C831F]/10 text-[#0C831F] border-l-4 border-[#0C831F]'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-[#1C1C1C]'
                }`}
              >
                <span className="text-lg">{cat.icon}</span>
                <span className="truncate">{cat.name}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Mobile Category Bar */}
        <div className="md:hidden flex overflow-x-auto gap-2 pb-2 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => { setSelectedCategory(cat.id); setSearchQuery(''); }}
              className={`flex-shrink-0 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                selectedCategory === cat.id && !searchQuery
                  ? 'bg-[#0C831F] text-white shadow-xs'
                  : 'bg-white text-gray-700 border border-gray-200'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Right Product Grid */}
        <main className="md:col-span-9 lg:col-span-10">
          <div className="bg-white rounded-2xl p-4 shadow-xs border border-gray-100 mb-4 bg-gradient-to-r from-[#F8CB46]/20 to-[#0C831F]/10 flex items-center justify-between">
            <div>
              <h1 className="text-lg font-black text-[#1C1C1C]">Superfast Delivery in 10 Minutes ⚡</h1>
              <p className="text-xs text-gray-600 font-medium">Fresh groceries, dairy, snacks & household essentials delivered instantly.</p>
            </div>
            <div className="hidden sm:block text-right">
              <span className="text-xs font-bold bg-[#0C831F] text-white px-2.5 py-1 rounded-full">100% Safe & Hygienic</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {displayedProducts.map(product => {
              const qty = getQuantity(product.id);
              const isOut = !product.inStock || product.stock === 0;

              return (
                <div key={product.id} className="bg-white rounded-2xl border border-gray-200/80 p-3 flex flex-col justify-between hover:shadow-md transition-all group relative">
                  {/* Discount / Out of stock badge */}
                  <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
                    {product.discount && (
                      <span className="bg-[#0C831F] text-white text-[10px] font-black px-2 py-0.5 rounded-md shadow-xs">
                        {product.discount}% OFF
                      </span>
                    )}
                    {isOut && (
                      <span className="bg-gray-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                        Out of Stock
                      </span>
                    )}
                  </div>

                  {/* Product Image */}
                  <div className="w-full h-32 relative mb-2 bg-gray-50 rounded-xl overflow-hidden flex items-center justify-center">
                    <img
                      src={product.image ? `https://picsum.photos/seed/${product.id}/300/200` : 'https://picsum.photos/seed/placeholder/300/200'}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Time Badge */}
                  <div className="flex items-center gap-1 text-[10px] font-bold text-gray-500 bg-gray-100 w-fit px-1.5 py-0.5 rounded mb-1">
                    <Clock size={10} className="text-[#0C831F]" />
                    <span>10 MINS</span>
                  </div>

                  {/* Name & Unit */}
                  <div className="mb-2">
                    <h3 className="text-xs font-bold text-[#1C1C1C] line-clamp-2 leading-tight mb-0.5">{product.name}</h3>
                    <p className="text-[11px] text-gray-500 font-medium">{product.unit || '1 pc'}</p>
                  </div>

                  {/* Price and Morphing Add Button */}
                  <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100">
                    <div>
                      <div className="text-xs font-black text-[#1C1C1C]">₹{product.price}</div>
                      {product.mrp && product.mrp > product.price && (
                        <div className="text-[10px] text-gray-400 line-through">₹{product.mrp}</div>
                      )}
                    </div>

                    {isOut ? (
                      <button disabled className="bg-gray-100 text-gray-400 text-xs font-bold px-3 py-1.5 rounded-xl cursor-not-allowed">
                        Sold Out
                      </button>
                    ) : qty === 0 ? (
                      <button
                        onClick={() => addToCart(product.id)}
                        className="bg-white border-2 border-[#0C831F] text-[#0C831F] hover:bg-[#0C831F] hover:text-white px-4 py-1.5 rounded-xl text-xs font-black transition-all shadow-xs"
                      >
                        ADD
                      </button>
                    ) : (
                      <div className="flex items-center bg-[#0C831F] text-white rounded-xl px-2 py-1 shadow-xs">
                        <button
                          onClick={() => decrementQuantity(product.id)}
                          className="w-5 h-5 flex items-center justify-center font-bold hover:bg-[#0a6e19] rounded"
                        >
                          -
                        </button>
                        <span className="mx-2 text-xs font-black">{qty}</span>
                        <button
                          onClick={() => incrementQuantity(product.id)}
                          className="w-5 h-5 flex items-center justify-center font-bold hover:bg-[#0a6e19] rounded"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>

      {/* Sticky Floating Cart Bar */}
      {itemCount > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-[#0C831F] text-white px-6 py-3.5 rounded-2xl shadow-xl shadow-green-900/20 flex items-center justify-between max-w-md w-full z-40 animate-bounce-short">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-xl">
              <ShoppingBag size={20} />
            </div>
            <div>
              <div className="text-xs font-bold opacity-90">{itemCount} items • ₹{subtotal}</div>
              <div className="text-sm font-black">Extra taxes included</div>
            </div>
          </div>
          <button
            onClick={() => setIsCartOpen(true)}
            className="bg-white text-[#0C831F] px-5 py-2.5 rounded-xl font-black text-xs hover:bg-gray-100 transition-all flex items-center gap-1 shadow-sm"
          >
            <span>View Cart</span>
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Cart Drawer / Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl animate-slide-left">
            <div className="p-4 border-b flex items-center justify-between bg-[#F8CB46]">
              <div className="flex items-center gap-2">
                <ShoppingBag className="text-[#1C1C1C]" />
                <h2 className="font-black text-[#1C1C1C] text-lg">My Cart ({itemCount} items)</h2>
              </div>
              <button onClick={() => setIsCartOpen(false)} className="p-2 bg-black/10 hover:bg-black/20 rounded-full font-bold">✕</button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto space-y-3">
              <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex items-center gap-2 text-xs font-bold text-[#0C831F]">
                <span>⚡ Delivery in 10 minutes from Dark Store #402</span>
              </div>

              {cart.map(item => (
                <div key={item.id} className="flex items-center justify-between border-b pb-3">
                  <div>
                    <div className="font-bold text-sm text-[#1C1C1C]">{item.name}</div>
                    <div className="text-xs text-gray-500">₹{item.price} each</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-black text-sm">₹{item.price * item.quantity}</span>
                    <div className="flex items-center bg-[#0C831F] text-white rounded-lg px-2 py-1">
                      <button onClick={() => decrementQuantity(item.id)} className="px-1 font-bold">-</button>
                      <span className="mx-2 text-xs font-black">{item.quantity}</span>
                      <button onClick={() => incrementQuantity(item.id)} className="px-1 font-bold">+</button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="bg-gray-50 p-4 rounded-xl space-y-2 mt-4 text-xs font-medium">
                <div className="flex justify-between"><span>Item Total</span><span>₹{subtotal}</span></div>
                <div className="flex justify-between"><span>Handling Charge</span><span>₹{handlingFee}</span></div>
                <div className="flex justify-between"><span>Delivery Fee</span><span>{deliveryFee === 0 ? <span className="text-[#0C831F] font-bold">FREE</span> : `₹${deliveryFee}`}</span></div>
                <div className="border-t pt-2 flex justify-between font-black text-sm text-[#1C1C1C]">
                  <span>Grand Total</span>
                  <span>₹{grandTotal}</span>
                </div>
              </div>
            </div>

            <div className="p-4 border-t bg-white">
              <button
                onClick={() => { setIsCartOpen(false); setIsCheckout(true); }}
                className="w-full bg-[#0C831F] hover:bg-[#0a6e19] text-white py-3.5 rounded-xl font-black text-sm shadow-lg shadow-green-600/20 flex items-center justify-center gap-2"
              >
                <span>Proceed to Pay ₹{grandTotal}</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Checkout / Order Success Modal */}
      {isCheckout && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl">
            {orderPlaced ? (
              <>
                <div className="w-16 h-16 bg-[#0C831F]/10 text-[#0C831F] rounded-full flex items-center justify-center mx-auto">
                  <Check size={32} />
                </div>
                <h2 className="text-xl font-black text-[#1C1C1C]">Order Placed Successfully! 🎉</h2>
                <p className="text-xs text-gray-500">Your order ID is <span className="font-bold text-[#1C1C1C]">{orderPlaced.id}</span>. Our rider is picking up your items from the dark store.</p>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
                  <span className="font-bold">Delivery Handover PIN:</span> <span className="text-base font-black tracking-widest">{orderPlaced.handoverPin}</span>
                </div>
                <button
                  onClick={() => { setOrderPlaced(null); setIsCheckout(false); }}
                  className="w-full bg-[#0C831F] text-white py-3 rounded-xl font-black text-sm"
                >
                  Back to Store
                </button>
              </>
            ) : (
              <>
                <h2 className="text-lg font-black text-[#1C1C1C]">Select Payment Mode</h2>
                <div className="space-y-2 text-left">
                  <label className="flex items-center gap-3 p-3 border rounded-xl cursor-pointer hover:bg-gray-50">
                    <input type="radio" name="pay" defaultChecked className="accent-[#0C831F]" />
                    <div>
                      <div className="font-bold text-xs">UPI / Google Pay / PhonePe / Paytm</div>
                      <div className="text-[10px] text-gray-500">Instant & Secure Online Payment</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-3 border rounded-xl cursor-pointer hover:bg-gray-50">
                    <input type="radio" name="pay" className="accent-[#0C831F]" />
                    <div>
                      <div className="font-bold text-xs">Cash on Delivery (COD)</div>
                      <div className="text-[10px] text-gray-500">Pay cash when delivery arrives</div>
                    </div>
                  </label>
                </div>
                <div className="flex gap-2 pt-2">
                  <button onClick={() => setIsCheckout(false)} className="flex-1 bg-gray-100 py-3 rounded-xl font-bold text-xs">Cancel</button>
                  <button onClick={handlePlaceOrder} className="flex-1 bg-[#0C831F] text-white py-3 rounded-xl font-black text-xs">Confirm Order</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
