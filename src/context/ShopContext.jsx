import { useCallback, useEffect, useMemo, useState } from 'react';
import { ShopContext } from './shopContextObject.js';
import { readStorage, writeStorage } from '../utils/storage.js';
import { MAX_QTY } from '../utils/cartUtils.js';

// Общее состояние магазина: корзина, избранное, промокод, тема.
// Хранится в контексте, чтобы шапка, каталог и корзина видели одни данные,
// и синхронизируется с localStorage.

const KEYS = {
  cart: 'pinout-spa-cart',
  favorites: 'pinout-spa-favorites',
  promo: 'pinout-spa-promo',
  theme: 'pinout-spa-theme',
};

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => readStorage(KEYS.cart, []));
  const [favorites, setFavorites] = useState(() => readStorage(KEYS.favorites, []));
  const [promo, setPromo] = useState(() => readStorage(KEYS.promo, ''));
  const [theme, setTheme] = useState(() => readStorage(KEYS.theme, 'dark'));

  // любое изменение состояния сразу сохраняется в браузере
  useEffect(() => {
    writeStorage(KEYS.cart, cart);
  }, [cart]);
  useEffect(() => {
    writeStorage(KEYS.favorites, favorites);
  }, [favorites]);
  useEffect(() => {
    writeStorage(KEYS.promo, promo);
  }, [promo]);
  useEffect(() => {
    writeStorage(KEYS.theme, theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const addToCart = useCallback((id) => {
    setCart((items) => {
      const found = items.find((item) => item.id === id);
      if (!found) return [...items, { id, qty: 1 }];
      return items.map((item) => (item.id === id ? { ...item, qty: Math.min(MAX_QTY, item.qty + 1) } : item));
    });
  }, []);

  const setQty = useCallback((id, qty) => {
    const value = Math.min(MAX_QTY, Math.max(1, qty));
    setCart((items) => items.map((item) => (item.id === id ? { ...item, qty: value } : item)));
  }, []);

  const removeFromCart = useCallback((id) => {
    setCart((items) => items.filter((item) => item.id !== id));
  }, []);

  const restoreItem = useCallback((item, index) => {
    setCart((items) => {
      const copy = [...items];
      copy.splice(index, 0, item);
      return copy;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setPromo('');
  }, []);

  const toggleFavorite = useCallback((id) => {
    setFavorites((ids) => (ids.includes(id) ? ids.filter((fav) => fav !== id) : [...ids, id]));
  }, []);

  const toggleTheme = useCallback(() => setTheme((value) => (value === 'dark' ? 'light' : 'dark')), []);

  const value = useMemo(() => ({
    cart,
    cartCount: cart.reduce((total, item) => total + item.qty, 0),
    addToCart,
    setQty,
    removeFromCart,
    restoreItem,
    clearCart,
    favorites,
    toggleFavorite,
    promo,
    setPromo,
    theme,
    toggleTheme,
  }), [cart, addToCart, setQty, removeFromCart, restoreItem, clearCart, favorites, toggleFavorite, promo, theme, toggleTheme]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
