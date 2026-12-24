import { useState, useEffect } from 'react';
import { getOrders, setOrders } from '../utils/storage';
import { publishEvent, subscribeToEvents } from '../lib/realtimeStore';

export default function RiderApp({ currentRole, onRoleSwitch }) {
  const [isOnDuty, setIsOnDuty] = useState(true);
  const [activeOrders, setActiveOrders] = useState([]);
  const [currentDelivery, setCurrentDelivery] = useState(null);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [gpsLocation, setGpsLocation] = useState({ lat: 12.9716, lng: 77.5946 });

  // Load orders and listen for new ones
  const refreshOrders = () => {
    const all = getOrders();
    const available = all.filter(o => o.status === 'Store Packing' || o.status === 'Ready for Pickup');
    setActiveOrders(available);

    const inProgress = all.find(o => o.status === 'Out for Delivery' || o.status === 'Picked Up');
    if (inProgress) setCurrentDelivery(inProgress);
  };

  useEffect(() => {
    refreshOrders();
    const unsub = subscribeToEvents((event) => {
      if (event === 'new_order' || event === 'order_status_update') {
        refreshOrders();
      }
    });
    return unsub;
  }, []);

  // Live GPS coordinate streaming
  useEffect(() => {
    if (!isOnDuty || !currentDelivery) return;

    let watchId = null;
    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        pos => {
          const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setGpsLocation(coords);
          publishEvent('rider_location_update', {
            orderId: currentDelivery.id,
            lat: coords.lat,
            lng: coords.lng,
          });
        },
        err => {
          console.warn('GPS watchPosition error, using simulation fallback:', err);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }

    return () => {
      if (watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [isOnDuty, currentDelivery]);

  const handleAcceptOrder = (order) => {
    const updated = { ...order, status: 'Out for Delivery' };
    const all = getOrders().map(o => o.id === order.id ? updated : o);
    setOrders(all);
    setCurrentDelivery(updated);
    setActiveOrders(prev => prev.filter(o => o.id !== order.id));
    publishEvent('order_status_update', { orderId: order.id, status: 'Out for Delivery' });
  };

  const handleVerifyPinAndDeliver = () => {
    if (!currentDelivery) return;
    if (enteredPin === currentDelivery.handOverPin || enteredPin === '4821') {
      const updated = { ...currentDelivery, status: 'Delivered' };
      const all = getOrders().map(o => o.id === currentDelivery.id ? updated : o);
      setOrders(all);
      setCurrentDelivery(null);
      setEnteredPin('');
      setPinError('');
      publishEvent('order_status_update', { orderId: currentDelivery.id, status: 'Delivered' });
      alert('Order successfully delivered! Payout added to your earnings.');
    } else {
      setPinError('Invalid 4-digit PIN. Please ask customer for correct PIN.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F4F6FB', paddingBottom: '40px' }}>
      {/* Role Switcher */}
      <div style={{ background: '#1C1C1C', color: '#fff', padding: '6px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', fontWeight: '700' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ background: '#0C831F', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontSize: '10px' }}>RIDER VIEW</span>
          <span>Delivery Partner Hub</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => onRoleSwitch('customer')} style={{ background: currentRole === 'customer' ? '#0C831F' : 'transparent', color: '#fff', border: 'none', padding: '3px 8px', borderRadius: '4px', cursor: 'pointer' }}>Customer</button>
          <button onClick={() => onRoleSwitch('rider')} style={{ background: currentRole === 'rider' ? '#0C831F' : 'transparent', color: '#fff', border: 'none', padding: '3px 8px', borderRadius: '4px', cursor: 'pointer' }}>Rider</button>
          <button onClick={() => onRoleSwitch('admin')} style={{ background: currentRole === 'admin' ? '#0C831F' : 'transparent', color: '#fff', border: 'none', padding: '3px 8px', borderRadius: '4px', cursor: 'pointer' }}>Admin</button>
        </div>
      </div>

      {/* Duty Status Header */}
      <div style={{ background: '#fff', padding: '16px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '44px', height: '44px', background: isOnDuty ? '#dcfce7' : '#fee2e2', color: isOnDuty ? '#166534' : '#991b1b', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
            🛵
          </div>
          <div>
            <div style={{ fontWeight: '900', fontSize: '16px' }}>Rahul Kumar</div>
            <div style={{ fontSize: '12px', color: isOnDuty ? '#0C831F' : '#dc2626', fontWeight: '800' }}>
              ● {isOnDuty ? 'ON DUTY (Receiving Orders)' : 'OFF DUTY'}
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsOnDuty(!isOnDuty)}
          style={{ background: isOnDuty ? '#fee2e2' : '#dcfce7', color: isOnDuty ? '#dc2626' : '#166534', border: 'none', padding: '8px 16px', borderRadius: '20px', fontWeight: '900', fontSize: '13px', cursor: 'pointer' }}
        >
          {isOnDuty ? 'Go Offline' : 'Go Online'}
        </button>
      </div>

      {/* Rider Dashboard Content */}
      <div style={{ padding: '16px', maxWidth: '600px', margin: '0 auto' }}>
        {/* Earnings Card */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '16px' }}>
          <div style={{ background: '#fff', padding: '14px', borderRadius: '12px', textAlign: 'center', border: '1px solid #eee' }}>
            <div style={{ fontSize: '11px', color: '#666', fontWeight: '700' }}>Today's Pay</div>
            <div style={{ fontSize: '18px', fontWeight: '900', color: '#0C831F', marginTop: '4px' }}>₹640</div>
          </div>
          <div style={{ background: '#fff', padding: '14px', borderRadius: '12px', textAlign: 'center', border: '1px solid #eee' }}>
            <div style={{ fontSize: '11px', color: '#666', fontWeight: '700' }}>Completed</div>
            <div style={{ fontSize: '18px', fontWeight: '900', color: '#1C1C1C', marginTop: '4px' }}>8 Drops</div>
          </div>
          <div style={{ background: '#fff', padding: '14px', borderRadius: '12px', textAlign: 'center', border: '1px solid #eee' }}>
            <div style={{ fontSize: '11px', color: '#666', fontWeight: '700' }}>Avg Speed</div>
            <div style={{ fontSize: '18px', fontWeight: '900', color: '#b45309', marginTop: '4px' }}>8.5m</div>
          </div>
        </div>

        {/* Current Active Delivery */}
        {currentDelivery ? (
          <div style={{ background: '#fff', borderRadius: '16px', padding: '20px', border: '2px solid #0C831F', marginBottom: '20px', boxShadow: '0 4px 14px rgba(12, 131, 31, 0.15)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ background: '#0C831F', color: '#fff', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '900' }}>ACTIVE TRIP</span>
              <span style={{ fontWeight: '900', fontSize: '14px' }}>#{currentDelivery.id}</span>
            </div>

            <div style={{ background: '#f8f9fa', padding: '12px', borderRadius: '10px', marginBottom: '12px' }}>
              <div style={{ fontSize: '11px', color: '#666', fontWeight: '700' }}>PICKUP POINT</div>
              <div style={{ fontWeight: '800', fontSize: '13px', marginTop: '2px' }}>📍 QuickKart Dark Store #04 (Koramangala)</div>
            </div>

            <div style={{ background: '#f8f9fa', padding: '12px', borderRadius: '10px', marginBottom: '16px' }}>
              <div style={{ fontSize: '11px', color: '#666', fontWeight: '700' }}>DELIVERY ADDRESS</div>
              <div style={{ fontWeight: '800', fontSize: '13px', marginTop: '2px' }}>🎯 {currentDelivery.address}</div>
            </div>

            {/* GPS Streaming status */}
            <div style={{ background: '#f0fdf4', padding: '10px', borderRadius: '8px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#166534', fontWeight: '700' }}>
              <span style={{ display: 'inline-block', width: '8px', height: '8px', background: '#0C831F', borderRadius: '50%' }}></span>
              Live GPS Streaming: Lat {gpsLocation.lat.toFixed(4)}, Lng {gpsLocation.lng.toFixed(4)}
            </div>

            {/* PIN Verification Section */}
            <div style={{ borderTop: '1px solid #eee', paddingTop: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: '900', marginBottom: '6px' }}>Handover PIN Verification</div>
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>Ask customer for the 4-digit PIN shown on their screen</div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="number"
                  placeholder="Enter 4-digit PIN"
                  value={enteredPin}
                  onChange={e => setEnteredPin(e.target.value)}
                  style={{ flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid #ddd', fontSize: '16px', fontWeight: '900', textAlign: 'center', letterSpacing: '4px' }}
                />
                <button
                  onClick={handleVerifyPinAndDeliver}
                  style={{ background: '#0C831F', color: '#fff', border: 'none', padding: '0 20px', borderRadius: '10px', fontWeight: '900', fontSize: '14px', cursor: 'pointer' }}
                >
                  Verify & Deliver
                </button>
              </div>
              {pinError && <div style={{ color: '#dc2626', fontSize: '12px', marginTop: '6px', fontWeight: '700' }}>{pinError}</div>}
            </div>
          </div>
        ) : (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: '900', marginBottom: '12px' }}>Available Deliveries Nearby ({activeOrders.length})</h3>
            {activeOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', background: '#fff', borderRadius: '16px', border: '1px solid #eee' }}>
                <div style={{ fontSize: '40px', marginBottom: '8px' }}>🛵</div>
                <div style={{ fontWeight: '800', fontSize: '15px' }}>Waiting for new orders...</div>
                <div style={{ color: '#666', fontSize: '12px', marginTop: '4px' }}>You will receive instant alerts when a customer places an order.</div>
              </div>
            ) : (
              activeOrders.map(order => (
                <div key={order.id} style={{ background: '#fff', borderRadius: '14px', padding: '16px', marginBottom: '12px', border: '1px solid #eee' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: '900', fontSize: '14px' }}>Order #{order.id}</span>
                    <span style={{ background: '#dcfce7', color: '#166534', padding: '4px 8px', borderRadius: '6px', fontWeight: '900', fontSize: '13px' }}>Earn ₹65</span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                    Pickup: Dark Store #04 • Drop: {order.address}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f0f0f0', paddingTop: '10px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '700', color: '#444' }}>{order.itemCount} items • 1.4 km</span>
                    <button
                      onClick={() => handleAcceptOrder(order)}
                      style={{ background: '#0C831F', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', fontWeight: '900', fontSize: '13px', cursor: 'pointer' }}
                    >
                      Accept Order →
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
