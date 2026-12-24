import { useState, useMemo, useEffect } from 'react';
import { categories, products as initialProducts } from '../data/products';
import { useCart } from '../hooks/useCart';
import { useAddress } from '../hooks/useAddress';
import { getOrders, addOrder, getCoupon, setCoupon, clearCoupon } from '../utils/storage';
import { publishEvent, subscribeToEvents } from '../lib/realtimeStore';
import Header from '../components/Header';
import Icons from '../components/Icons';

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
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('shop'); // 'shop', 'orders', 'tracking'
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCouponState] = useState(getCoupon());
  const [couponError, setCouponError] = useState('');
  const [currentOrder, setCurrentOrder] = useState(null);
  const [ordersList, setOrdersList] = useState(getOrders());
  const [deliveryTip, setDeliveryTip] = useState(20);

  // Address form state
  const [addressType, setAddressType] = useState(address?.type || 'Home');
  const [addressLabel, setAddressLabel] = useState(address?.label || 'Home');
  const [addressText, setAddressText] = useState(address?.address || '');

  // Listen for real-time inventory updates from Admin
  useEffect(() => {
    const unsub = subscribeToEvents((event, payload) => {
      if (event === 'inventory_update' || event === 'catalog_update') {
        const saved = localStorage.getItem('qk_products');
        if (saved) setProductsList(JSON.parse(saved));
      }
      if (event === 'order_status_update') {
        setOrdersList(getOrders());
        if (currentOrder && currentOrder.id === payload.orderId) {
          setCurrentOrder(prev => prev ? { ...prev, status: payload.status } : null);
        }
      }
    });
    return unsub;
  }, [currentOrder]);

  const displayedProducts = useMemo(() => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return productsList.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }
    return productsList.filter(p => p.category === selectedCategory);
  }, [searchQuery, selectedCategory, productsList]);

  const deliveryFee = subtotal >= 199 || subtotal === 0 ? 0 : 25;
  const handlingFee = subtotal > 0 ? 5 : 0;
  const discountAmount = appliedCoupon ? Math.round(subtotal * 0.15) : 0;
  const finalTotal = Math.max(0, subtotal + deliveryFee + handlingFee + deliveryTip - discountAmount);

  const handleApplyCoupon = () => {
    setCouponError('');
    if (couponInput.trim().toUpperCase() === 'SAVE50' || couponInput.trim().toUpperCase() === 'QUICK50') {
      const couponObj = { code: 'SAVE50', discountPercent: 15 };
      setCoupon(couponObj);
      setAppliedCouponState(couponObj);
      setCouponInput('');
    } else {
      setCouponError('Invalid coupon code. Try SAVE50');
    }
  };

  const handleRemoveCoupon = () => {
    clearCoupon();
    setAppliedCouponState(null);
  };

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!addressText.trim()) return;
    const newAddr = { type: addressType, label: addressLabel || addressType, address: addressText };
    updateAddress(newAddr);
    setIsAddressModalOpen(false);
  };

  const handlePlaceOrder = () => {
    const handOverPin = Math.floor(1000 + Math.random() * 9000).toString();
    const newOrder = {
      id: 'QK' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
      items: [...cart],
      itemCount,
      total: finalTotal,
      address: address?.address || '123 Main Street, Bangalore',
      paymentMethod,
      status: 'Store Packing',
      handOverPin,
      rider: { name: 'Rahul Kumar', phone: '+91 98765 43210', rating: '4.8', vehicle: 'EV Scooter - KA01AB1234' }
    };
    addOrder(newOrder);
    setOrdersList(getOrders());
    setCurrentOrder(newOrder);
    clearCart();
    setIsCartOpen(false);
    setActiveTab('tracking');
    publishEvent('new_order', newOrder);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F4F6FB', paddingBottom: '90px' }}>
      {/* Role switcher bar */}
      <div style={{ background: '#1C1C1C', color: '#fff', padding: '6px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', fontWeight: '700' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ background: '#F8CB46', color: '#1C1C1C', padding: '2px 6px', borderRadius: '4px', fontSize: '10px' }}>BLINKIT V2</span>
          <span>Hyperlocal 10-Min Delivery</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => onRoleSwitch('customer')} style={{ background: currentRole === 'customer' ? '#0C831F' : 'transparent', color: '#fff', border: 'none', padding: '3px 8px', borderRadius: '4px', cursor: 'pointer' }}>Customer</button>
          <button onClick={() => onRoleSwitch('rider')} style={{ background: currentRole === 'rider' ? '#0C831F' : 'transparent', color: '#fff', border: 'none', padding: '3px 8px', borderRadius: '4px', cursor: 'pointer' }}>Rider</button>
          <button onClick={() => onRoleSwitch('admin')} style={{ background: currentRole === 'admin' ? '#0C831F' : 'transparent', color: '#fff', border: 'none', padding: '3px 8px', borderRadius: '4px', cursor: 'pointer' }}>Admin</button>
        </div>
      </div>

      <Header
        address={address}
        onAddressClick={() => setIsAddressModalOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onCartClick={() => setIsCartOpen(true)}
        cartCount={itemCount}
      />

      {/* Navigation Tabs (Shop / Orders / Tracking) */}
      <div style={{ display: 'flex', background: '#fff', borderBottom: '1px solid #eee', padding: '0 16px' }}>
        <button
          onClick={() => setActiveTab('shop')}
          style={{ flex: 1, padding: '12px', background: 'none', border: 'none', borderBottom: activeTab === 'shop' ? '3px solid #0C831F' : '3px solid transparent', fontWeight: activeTab === 'shop' ? '8px' : '6px', color: activeTab === 'shop' ? '#0C831F' : '#666', cursor: 'pointer', fontSize: '14px' }}
        >
          🛍️ Quick Store
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          style={{ flex: 1, padding: '12px', background: 'none', border: 'none', borderBottom: activeTab === 'orders' ? '3px solid #0C831F' : '3px solid transparent', fontWeight: activeTab === 'orders' ? '8px' : '6px', color: activeTab === 'orders' ? '#0C831F' : '#666', cursor: 'pointer', fontSize: '14px' }}
        >
          📦 My Orders ({ordersList.length})
        </button>
        {currentOrder && (
          <button
            onClick={() => setActiveTab('tracking')}
            style={{ flex: 1, padding: '12px', background: 'none', border: 'none', borderBottom: activeTab === 'tracking' ? '3px solid #0C831F' : '3px solid transparent', fontWeight: '800', color: '#0C831F', cursor: 'pointer', fontSize: '14px' }}
          >
            ⚡ Live Track
          </button>
        )}
      </div>

      {activeTab === 'shop' && (
        <div>
          {/* Promo Banner */}
          <div style={{ margin: '16px', background: 'linear-gradient(135deg, #F8CB46 0%, #ffbb00 100%)', borderRadius: '16px', padding: '16px 20px', color: '#1C1C1C', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 12px rgba(248, 203, 70, 0.3)' }}>
            <div>
              <div style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', background: '#1C1C1C', color: '#F8CB46', display: 'inline-block', padding: '2px 8px', borderRadius: '4px', marginBottom: '6px' }}>Mega Savings</div>
              <div style={{ fontSize: '18px', fontWeight: '900', lineHeight: '1.2' }}>Get 15% OFF on groceries</div>
              <div style={{ fontSize: '12px', fontWeight: '600', marginTop: '4px', opacity: 0.85 }}>Use code <span style={{ background: '#fff', padding: '1px 4px', borderRadius: '4px', fontWeight: '850' }}>SAVE50</span> at checkout</div>
            </div>
            <div style={{ fontSize: '42px' }}>🛒</div>
          </div>

          {/* Split Layout: Subcategory rail + Product Grid */}
          <div style={{ display: 'flex', minHeight: '60vh' }}>
            {/* Left Category Rail */}
            <div style={{ width: '100px', background: '#fff', borderRight: '1px solid #eee', paddingBottom: '40px', flexShrink: 0 }}>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => { setSelectedCategory(cat.id); setSearchQuery(''); }}
                  style={{
                    width: '1005',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '12px 4px',
                    background: selectedCategory === cat.id ? '#f0fdf4' : 'transparent',
                    border: 'none',
                    borderLeft: selectedCategory === cat.id ? '4px solid #0C831F' : '4px solid transparent',
                    cursor: 'pointer',
                    textAlign: 'center',
                    gap: '4px'
                  }}
                >
                  <span style={{ fontSize: '24px' }}>{cat.icon}</span>
                  <span style={{ fontSize: '11px', fontWeight: selectedCategory === cat.id ? '800' : '600', color: selectedCategory === cat.id ? '#0C831F' : '#444', lineHeight: '1.2' }}>{cat.name}</span>
                </button>
              ))}
            </div>

            {/* Right Product Grid */}
            <div style={{ flex: 1, padding: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '12px' }}>
                {displayedProducts.map(product => {
                  const qty = getQuantity(product.id);
                  const isOutOfStock = product.inStock === false;

                  return (
                    <div key={product.id} style={{ background: '#fff', borderRadius: '14px', border: '1px solid #eee', overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative', opacity: isOutOfStock ? 0.6 : 1 }}>
                      {product.discount > 0 && !isOutOfStock && (
                        <span style={{ position: 'absolute', top: '8px', left: '8px', background: '#0C831F', color: '#fff', fontSize: '9.5px', fontWeight: '800', padding: '2px 6px', borderRadius: '4px', zIndex: 2 }}>{product.discount}% OFF</span>
                      )}
                      <div style={{ height: '110px', background: '#f8f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '42px', position: 'relative' }}>
                        {categories.find(c => c.id === product.category)?.icon || '📦'}
                        {isOutOfStock && (
                          <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', color: '#dc2626', fontSize: '12px', textAlign: 'center', padding: '4px' }}>
                            OUT OF STOCK
                          </div>
                        )}
                      </div>

                      <div style={{ padding: '10px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: '750', color: '#1C1C1C', lineHeight: '1.25', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{product.name}</div>
                          <div style={{ fontSize: '11px', color: '#777', marginTop: '2px' }}>{product.unit}</div>
                        </div>

                        <div style={{ marginTop: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '14px', fontWeight: '900', color: '#1C1C1C' }}>₹{product.price}</span>
                            {product.mrp > product.price && <span style={{ fontSize: '11px', color: '#888', textDecoration: 'line-through' }}>₹{product.mrp}</span>}
                          </div>

                          <div style={{ marginTop: '8px' }}>
                            {isOutOfStock ? (
                              <button disabled style={{ width: '100%', padding: '6px', background: '#e5e7eb', color: '#9ca3af', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '12px' }}>SOLD OUT</button>
                            ) : qty === 0 ? (
                              <button
                                onClick={() => addToCart(product)}
                                style={{ width: '100%', padding: '6px', background: '#fff', border: '1px solid #0C831F', color: '#0C831F', borderRadius: '8px', fontWeight: '800', fontSize: '12px', cursor: 'pointer', transition: 'all 0.1s' }}
                              >
                                ADD
                              </button>
                            ) : (
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#0C831F', color: '#fff', borderRadius: '8px', padding: '3px 8px' }}>
                                <button onClick={() => decrementQuantity(product.id)} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: '900', fontSize: '16px', cursor: 'pointer' }}>-</button>
                                <span style={{ fontWeight: '900', fontSize: '13px' }}>{qty}</span>
                                <button onClick={() => incrementQuantity(product.id)} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: '900', fontSize: '16px', cursor: 'pointer' }}>+</button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div style={{ padding: '16px', maxWidth: '600px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '900', marginBottom: '16px' }}>Order History</h2>
          {ordersList.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', background: '#fff', borderRadius: '16px' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>📦</div>
              <div style={{ fontWeight: '800', fontSize: '16px' }}>No orders placed yet</div>
              <div style={{ color: '#666', fontSize: '13px', marginTop: '4px' }}>Shop groceries and get them delivered in 10 minutes!</div>
            </div>
          ) : (
            ordersList.map(ord => (
              <div key={ord.id} style={{ background: '#fff', borderRadius: '14px', padding: '16px', marginBottom: '14px', border: '1px solid #eee' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontWeight: '900', fontSize: '14px' }}>#{ord.id}</span>
                  <span style={{ fontSize: '12px', background: ord.status === 'Delivered' ? '#dcfce7' : '#fef3c7', color: ord.status === 'Delivered' ? '#166534' : '#b45309', padding: '3px 8px', borderRadius: '6px', fontWeight: '800' }}>{ord.status}</span>
                </div>
                <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>{ord.date} • {ord.itemCount} items • ₹{ord.total}</div>
                <div style={{ fontSize: '13px', color: '#444', background: '#f8f9fa', padding: '8px', borderRadius: '8px', marginBottom: '12px' }}>
                  <b>Deliver to:</b> {ord.address}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: '#0C831F' }}>Handover PIN: {ord.handOverPin || '4821'}</span>
                  <button
                    onClick={() => { setCurrentOrder(ord); setActiveTab('tracking'); }}
                    style={{ background: '#0C831F', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '8px', fontWeight: '800', fontSize: '12px', cursor: 'pointer' }}
                  >
                    Live Track →
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'tracking' && currentOrder && (
        <div style={{ padding: '16px', maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ background: '#fff', borderRadius: '16px', padding: '20px', border: '1px solid #eee', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <span style={{ fontSize: '12px', color: '#666', fontWeight: '700' }}>Live Tracking</span>
                <h3 style={{ fontSize: '18px', fontWeight: '900', margin: '2px 0 0 0' }}>Order #{currentOrder.id}</h3>
              </div>
              <div style={{ background: '#dcfce7', color: '#0C831F', padding: '6px 12px', borderRadius: '8px', fontWeight: '900', fontSize: '13px' }}>
                ⚡ Arriving in 10 mins
              </div>
            </div>

            {/* Stepper */}
            <div style={{ margin: '20px 0', borderLeft: '2px solid #0C831F', paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <div style={{ fontWeight: '900', fontSize: '14px', color: '#0C831F' }}>✓ Order Placed & Confirmed</div>
                <div style={{ fontSize: '12px', color: '#666' }}>We have received your payment via {currentOrder.paymentMethod}</div>
              </div>
              <div>
                <div style={{ fontWeight: '900', fontSize: '14px', color: currentOrder.status === 'Store Packing' || currentOrder.status === 'Out for Delivery' || currentOrder.status === 'Delivered' ? '#0C831F' : '#999' }}>
                  {currentOrder.status === 'Store Packing' ? '📦 Store Packing in Progress...' : '✓ Store Packing Completed'}
                </div>
              </div>
              <div>
                <div style={{ fontWeight: '900', fontSize: '14px', color: currentOrder.status === 'Out for Delivery' || currentOrder.status === 'Delivered' ? '#0C831F' : '#999' }}>
                  {currentOrder.status === 'Out for Delivery' ? '🛵 Rider Out for Delivery' : 'Rider Assigned & Dispatched'}
                </div>
              </div>
            </div>

            {/* Rider Card */}
            {currentOrder.rider && (
              <div style={{ background: '#f8f9fa', padding: '14px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '40px', height: '40px', background: '#0C831F', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900' }}>🛵</div>
                  <div>
                    <div style={{ fontWeight: '900', fontSize: '14px' }}>{currentOrder.rider.name}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{currentOrder.rider.vehicle} • ★ {currentOrder.rider.rating}</div>
                  </div>
                </div>
                <a href={`tel:${currentOrder.rider.phone}`} style={{ background: '#0C831F', color: '#fff', padding: '8px 12px', borderRadius: '8px', textDecoration: 'none', fontWeight: '800', fontSize: '13px' }}>Call Rider</a>
              </div>
            )}

            {/* Handover PIN */}
            <div style={{ marginTop: '16px', background: '#fef3c7', padding: '14px', borderRadius: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#92400e', fontWeight: '700' }}>Secure Delivery Handover PIN</div>
              <div style={{ fontSize: '28px', fontWeight: '900', color: '#b45309', letterSpacing: '4px', margin: '4px 0' }}>{currentOrder.handOverPin}</div>
              <div style={{ fontSize: '11px', color: '#78350f' }}>Share this 4-digit PIN with the delivery partner upon arrival</div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Bottom Cart Bar */}
      {itemCount > 0 && !isCartOpen && (
        <div
          onClick={() => setIsCartOpen(true)}
          style={{ position: 'fixed', bottom: '16px', left: '16px', right: '16px', background: '#0C831F', color: '#fff', padding: '14px 20px', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 6px 20px rgba(12, 131, 31, 0.4)', cursor: 'pointer', zIndex: 1000 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ background: 'rgba(255,255,255,0.2)', padding: '6px 10px', borderRadius: '8px', fontWeight: '900', fontSize: '14px' }}>{itemCount} ITEMS</div>
            <div style={{ fontSize: '15px', fontWeight: '900' }}>₹{finalTotal}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '900', fontSize: '14px' }}>
            <span>View Cart</span>
            <span>→</span>
          </div>
        </div>
      )}

      {/* Slide-Up Cart Drawer */}
      {isCartOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', justifyContent: 'flex-end', flexDirection: 'column' }} onClick={() => setIsCartOpen(false)}>
          <div style={{ background: '#fff', borderTopLeftRadius: '24px', borderTopRightRadius: '24px', maxHeight: '85vh', overflowY: 'auto', padding: '20px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '900', margin: 0 }}>My Cart</h3>
                <div style={{ fontSize: '12px', color: '#0C831F', fontWeight: '800', marginTop: '2px' }}>⚡ Delivery in 10 minutes</div>
              </div>
              <button onClick={() => setIsCartOpen(false)} style={{ background: '#eee', border: 'none', width: '32px', height: '32px', borderRadius: '50%', fontWeight: '900', cursor: 'pointer' }}>✕</button>
            </div>

            {/* Free Delivery Progress */}
            <div style={{ background: '#f0fdf4', padding: '12px', borderRadius: '12px', marginBottom: '16px' }}>
              <div style={{ fontSize: '12px', fontWeight: '800', color: '#0C831F', marginBottom: '6px' }}>
                {subtotal >= 199 ? '🎉 Free delivery unlocked!' : `Add ₹${199 - subtotal} more for FREE delivery`}
              </div>
              <div style={{ width: '100%', height: '6px', background: '#dcfce7', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${Math.min(100, (subtotal / 199) * 100)}%`, height: '100%', background: '#0C831F', borderRadius: '3px' }}></div>
              </div>
            </div>

            {/* Cart Items */}
            <div style={{ marginBottom: '16px' }}>
              {cart.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '800', color: '#1C1C1C' }}>{item.name}</div>
                    <div style={{ fontSize: '11px', color: '#777' }}>{item.unit} • ₹{item.price}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontWeight: '900', fontSize: '14px' }}>₹{item.price * item.quantity}</span>
                    <div style={{ display: 'flex', alignItems: 'center', background: '#0C831F', color: '#fff', borderRadius: '6px', padding: '2px 6px' }}>
                      <button onClick={() => decrementQuantity(item.id)} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: '900', cursor: 'pointer' }}>-</button>
                      <span style={{ fontWeight: '900', padding: '0 6px', fontSize: '12px' }}>{item.quantity}</span>
                      <button onClick={() => incrementQuantity(item.id)} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: '900', cursor: 'pointer' }}>+</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon Box */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: '800', marginBottom: '8px' }}>Apply Coupon</div>
              {appliedCoupon ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f0fdf4', padding: '10px 14px', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
                  <div style={{ fontSize: '13px', fontWeight: '800', color: '#0C831F' }}>✓ Coupon {appliedCoupon.code} applied (15% OFF)</div>
                  <button onClick={handleRemoveCoupon} style={{ background: 'none', border: 'none', color: '#dc2626', fontWeight: '800', fontSize: '12px', cursor: 'pointer' }}>Remove</button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder="Try SAVE50"
                    value={couponInput}
                    onChange={e => setCouponInput(e.target.value)}
                    style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '13px', outline: 'none' }}
                  />
                  <button onClick={handleApplyCoupon} style={{ background: '#1C1C1C', color: '#fff', border: 'none', padding: '0 16px', borderRadius: '8px', fontWeight: '800', fontSize: '13px', cursor: 'pointer' }}>Apply</button>
                </div>
              )}
              {couponError && <div style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }}>{couponError}</div>}
            </div>

            {/* Delivery Tip */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: '850', marginBottom: '8px' }}>Tip your Delivery Partner</div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[10, 20, 30, 50].map(tip => (
                  <button
                    key={tip}
                    onClick={() => setDeliveryTip(tip)}
                    style={{ flex: 1, padding: '8px', borderRadius: '8px', border: deliveryTip === tip ? '2px solid #0C831F' : '1px solid #ddd', background: deliveryTip === tip ? '#f0fdf4' : '#fff', fontWeight: '900', color: deliveryTip === tip ? '#0C831F' : '#333', cursor: 'pointer' }}
                  >
                    ₹{tip}
                  </button>
                ))}
              </div>
            </div>

            {/* Bill Breakdown */}
            <div style={{ background: '#f8f9fa', padding: '14px', borderRadius: '12px', marginBottom: '16px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#666' }}>Item Total</span>
                <span style={{ fontWeight: '800' }}>₹{subtotal}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#666' }}>Handling Charge</span>
                <span style={{ fontWeight: '800' }}>₹{handlingFee}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#666' }}>Delivery Fee</span>
                <span style={{ fontWeight: '800' }}>{deliveryFee === 0 ? <span style={{ color: '#0C831F' }}>FREE</span> : `₹${deliveryFee}`}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#666' }}>Delivery Tip</span>
                <span style={{ fontWeight: '800' }}>₹{deliveryTip}</span>
              </div>
              {appliedCoupon && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#0C831F' }}>
                  <span>Discount (15% OFF)</span>
                  <span style={{ fontWeight: '800' }}>-₹{discountAmount}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #ddd', paddingTop: '8px', marginTop: '8px', fontWeight: '900', fontSize: '15px' }}>
                <span>Grand Total</span>
                <span>₹{finalTotal}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: '850', marginBottom: '8px' }}>Payment Mode</div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => setPaymentMethod('UPI')}
                  style={{ flex: 1, padding: '10px', borderRadius: '10px', border: paymentMethod === 'UPI' ? '2px solid #0C831F' : '1px solid #ddd', background: paymentMethod === 'UPI' ? '#f0fdf4' : '#fff', fontWeight: '900', cursor: 'pointer' }}
                >
                  ⚡ UPI / Online
                </button>
                <button
                  onClick={() => setPaymentMethod('COD')}
                  style={{ flex: 1, padding: '10px', borderRadius: '10px', border: paymentMethod === 'COD' ? '2px solid #0C831F' : '1px solid #ddd', background: paymentMethod === 'COD' ? '#f0fdf4' : '#fff', fontWeight: '900', cursor: 'pointer' }}
                >
                  💵 Cash on Delivery
                </button>
              </div>
            </div>

            {/* Place Order Button */}
            <button
              onClick={handlePlaceOrder}
              style={{ width: '1005', background: '#0C831F', color: '#fff', border: 'none', padding: '14px', borderRadius: '14px', fontWeight: '900', fontSize: '16px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(12, 131, 31, 0.4)' }}
            >
              Place Order • ₹{finalTotal}
            </button>
          </div>
        </div>
      )}

      {/* Address Edit Modal */}
      {isAddressModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }} onClick={() => setIsAddressModalOpen(false)}>
          <div style={{ background: '#fff', borderRadius: '20px', width: '100%', maxWidth: '400px', padding: '24px' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: '18px', fontWeight: '900', marginBottom: '16px' }}>Select Delivery Address</h3>
            <form onSubmit={handleSaveAddress}>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                {['Home', 'Work', 'Custom'].map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => { setAddressType(t); setAddressLabel(t); }}
                    style={{ flex: 1, padding: '8px', borderRadius: '8px', border: addressType === t ? '2px solid #0C831F' : '1px solid #ddd', background: addressType === t ? '#f0fdf4' : '#fff', fontWeight: '800', fontSize: '13px', cursor: 'pointer' }}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', fontWeight: '800', color: '#666', display: 'block', marginBottom: '4px' }}>Complete Address</label>
                <textarea
                  rows={3}
                  value={addressText}
                  onChange={e => setAddressText(e.target.value)}
                  placeholder="House/Flat no., Street, Landmark, Pincode"
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd', fontFamily: 'inherit', resize: 'none', outline: 'none' }}
                />
              </div>
              <button type="submit" style={{ width: '100%', background: '#0C831F', color: '#fff', border: 'none', padding: '12px', borderRadius: '10px', fontWeight: '900', fontSize: '14px', cursor: 'pointer' }}>
                Save & Proceed
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
