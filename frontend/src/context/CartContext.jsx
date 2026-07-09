import { createContext, useState, useContext } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]); // { vendorId, items: [{ menuItem: id, name, price, quantity }] }
  const [currentVendor, setCurrentVendor] = useState(null);

  const addItem = (item, vendorId) => {
    if (currentVendor && currentVendor !== vendorId) {
      // For simplicity, enforce single vendor per order
      if (!window.confirm('Adding this item will clear your cart from the other vendor. Continue?')) {
        return;
      }
      setCart([]);
    }
    
    setCurrentVendor(vendorId);
    
    setCart(prev => {
      const existing = prev.find(i => i.menuItem === item._id);
      if (existing) {
        return prev.map(i => i.menuItem === item._id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { menuItem: item._id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  const removeItem = (itemId) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuItem === itemId);
      if (existing.quantity === 1) {
        const newCart = prev.filter(i => i.menuItem !== itemId);
        if (newCart.length === 0) setCurrentVendor(null);
        return newCart;
      }
      return prev.map(i => i.menuItem === itemId ? { ...i, quantity: i.quantity - 1 } : i);
    });
  };
  
  const clearCart = () => {
    setCart([]);
    setCurrentVendor(null);
  };

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{ cart, currentVendor, addItem, removeItem, clearCart, total }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
