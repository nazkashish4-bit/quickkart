const STORAGE_KEYS = {
  CART: 'quickkart_cart',
  ADDRESS: 'quickkart_address',
  ORDERS: 'quickkart_orders',
  COUPON: 'quickkart_coupon',
};

export const getCart = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.CART);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const setCart = (cart) => {
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
};

export const getAddress = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ADDRESS);
    return data ? JSON.parse(data) : { type: 'Home', label: 'Home', address: '123 Main Street, Bangalore 560001' };
  } catch {
    return { type: 'Home', label: 'Home', address: '123 Main Street, Bangalore 560001' };
  }
};

export const setAddress = (address) => {
  localStorage.setItem(STORAGE_KEYS.ADDRESS, JSON.stringify(address));
};

export const getOrders = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const setOrders = (orders) => {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
};

export const addOrder = (order) => {
  const orders = getOrders();
  orders.unshift(order);
  setOrders(orders);
};

export const getCoupon = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.COUPON);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

export const setCoupon = (coupon) => {
  localStorage.setItem(STORAGE_KEYS.COUPON, JSON.stringify(coupon));
};

export const clearCoupon = () => {
  localStorage.removeItem(STORAGE_KEYS.COUPON);
};
