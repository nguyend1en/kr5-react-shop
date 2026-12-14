import { useContext } from 'react';
import { ShopContext } from '../context/shopContextObject.js';

// доступ к корзине, избранному, промокоду и теме из любого компонента
export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShop нужно вызывать внутри <ShopProvider>');
  return context;
}
