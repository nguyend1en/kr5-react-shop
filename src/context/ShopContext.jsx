import { useCallback, useEffect, useMemo, useState } from 'react';
import { ShopContext } from './contexts.js';
import { readStorage, writeStorage } from '../utils/storage.js';
import { DELIVERY, MAX_QTY, PROMOS } from '../utils/cartUtils.js';

// Общее состояние магазина: корзина, избранное, доставка и промокод.
// Хранится в контексте, чтобы шапка, каталог, корзина и оформление видели одни данные,
// и синхронизируется с localStorage.
const KEYS = { cart: 'pinout-spa-cart', favorites: 'pinout-spa-favorites', checkout: 'pinout-spa-checkout', theme: 'pinout-spa-theme' };

function readCheckout() {
  const state = readStorage(KEYS.checkout, {});
  return {
    delivery: DELIVERY[state.delivery] ? state.delivery : 'courier',
    promo: PROMOS[state.promo] ? state.promo : '',
  };
}

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => readStorage(KEYS.cart, []));
  const [favorites, setFavorites] = useState(() => readStorage(KEYS.favorites, []));
  const [checkout, setCheckout] = useState(readCheckout);
  // тема: тёмная (как в КР №3–4) или светлая; выбор сохраняется
  const [theme, setTheme] = useState(() => readStorage(KEYS.theme, 'dark'));

  // любое изменение сразу сохраняется в браузере
  useEffect(() => {
    writeStorage(KEYS.cart, cart);
  }, [cart]);
  useEffect(() => {
    writeStorage(KEYS.favorites, favorites);
  }, [favorites]);
  useEffect(() => {
    writeStorage(KEYS.checkout, checkout);
  }, [checkout]);
  useEffect(() => {
    writeStorage(KEYS.theme, theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // добавить товар: возвращает false, если достигнут лимит 10 штук
  const addToCart = useCallback((id, count = 1) => {
    let added = true;
    setCart((items) => {
      const found = items.find((item) => item.id === id);
      if (!found) return [...items, { id, qty: Math.min(count, MAX_QTY) }];
      if (found.qty >= MAX_QTY) {
        added = false;
        return items;
      }
      return items.map((item) => (item.id === id ? { ...item, qty: Math.min(MAX_QTY, item.qty + count) } : item));
    });
    return added;
  }, []);

  const setQty = useCallback((id, qty) => {
    const value = Math.min(MAX_QTY, Math.max(1, qty || 1));
    setCart((items) => items.map((item) => (item.id === id ? { ...item, qty: value } : item)));
  }, []);

  const removeFromCart = useCallback((id) => setCart((items) => items.filter((item) => item.id !== id)), []);
  const replaceCart = useCallback((items) => setCart(items), []);
  const toggleFavorite = useCallback((id) => {
    setFavorites((ids) => (ids.includes(id) ? ids.filter((fav) => fav !== id) : [...ids, id]));
  }, []);
  const setDelivery = useCallback((delivery) => setCheckout((state) => ({ ...state, delivery })), []);
  const setPromo = useCallback((promo) => setCheckout((state) => ({ ...state, promo })), []);
  const toggleTheme = useCallback(() => setTheme((value) => (value === 'dark' ? 'light' : 'dark')), []);

  const value = useMemo(() => ({
    cart,
    cartCount: cart.reduce((total, item) => total + item.qty, 0),
    addToCart,
    setQty,
    removeFromCart,
    replaceCart,
    favorites,
    toggleFavorite,
    checkout,
    setDelivery,
    setPromo,
    theme,
    toggleTheme,
  }), [cart, addToCart, setQty, removeFromCart, replaceCart, favorites, toggleFavorite, checkout, setDelivery, setPromo, theme, toggleTheme]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
