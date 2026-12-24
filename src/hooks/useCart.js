import { useState, useEffect, useCallback } from 'react';
import { getCart, setCart } from '../utils/storage';

export function useCart() {
  const [cart, setCartState] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setCartState(getCart());
    setIsLoaded(true);
  }, []);

  const updateCart = useCallback((newCart) => {
    setCart(newCart);
    setCartState(newCart);
  }, []);

  const addToCart = useCallback((product) => {
    const newCart = [...cart];
    const existingIndex = newCart.findIndex(item => item.id === product.id);
    
    if (existingIndex >= 0) {
      newCart[existingIndex].quantity += 1;
    } else {
      newCart.push({ ...product, quantity: 1 });
    }
    updateCart(newCart);
  }, [cart, updateCart]);

  const removeFromCart = useCallback((productId) => {
    const newCart = cart.filter(item => item.id !== productId);
    updateCart(newCart);
  }, [cart, updateCart]);

  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const newCart = cart.map(item => 
      item.id === productId ? { ...item, quantity } : item
    );
    updateCart(newCart);
  }, [cart, updateCart, removeFromCart]);

  const incrementQuantity = useCallback((productId) => {
    const item = cart.find(i => i.id === productId);
    if (item) {
      updateQuantity(productId, item.quantity + 1);
    }
  }, [cart, updateQuantity]);

  const decrementQuantity = useCallback((productId) => {
    const item = cart.find(i => i.id === productId);
    if (item) {
      updateQuantity(productId, item.quantity - 1);
    }
  }, [cart, updateQuantity]);

  const getQuantity = useCallback((productId) => {
    const item = cart.find(i => i.id === productId);
    return item ? item.quantity : 0;
  }, [cart]);

  const clearCart = useCallback(() => {
    updateCart([]);
  }, [updateCart]);

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return {
    cart,
    isLoaded,
    itemCount,
    subtotal,
    addToCart,
    removeFromCart,
    updateQuantity,
    incrementQuantity,
    decrementQuantity,
    getQuantity,
    clearCart,
  };
}
