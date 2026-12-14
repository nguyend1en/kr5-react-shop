import { useNavigate } from 'react-router-dom';
import { useShop } from './useShop.js';
import { useToast } from './useToast.js';
import { getCachedProducts } from '../api/productsApi.js';
import { FREE_DELIVERY_FROM, MAX_QTY, calcTotals, getCartLines } from '../utils/cartUtils.js';
import { formatRub } from '../utils/productUtils.js';

// Добавление в корзину с уведомлениями из КР №4:
// «Добавлено в корзину» (одинаковые объединяются ×N), лимит 10 штук, сколько до бесплатной доставки.
export function useCartActions() {
  const { cart, addToCart, toggleFavorite, favorites, checkout } = useShop();
  const { notify } = useToast();
  const navigate = useNavigate();

  function deliveryHint(extraSum) {
    const totals = calcTotals(getCartLines(cart, getCachedProducts()), checkout);
    const left = FREE_DELIVERY_FROM - totals.subtotal - extraSum;
    return left > 0 ? ` До бесплатной доставки: ${formatRub(left)}.` : ' Доставка курьером — бесплатно!';
  }

  function addProduct(product) {
    const inCart = cart.find((item) => item.id === product.id);
    if (inCart && inCart.qty >= MAX_QTY) {
      notify(`«${product.title}»: в одном заказе не больше ${MAX_QTY} штук.`, { type: 'warning', title: 'Лимит количества', key: 'limit' });
      return;
    }
    addToCart(product.id);
    const count = cart.reduce((total, item) => total + item.qty, 0) + 1;
    notify(`«${product.title}» в корзине. Товаров: ${count}.${deliveryHint(product.price)}`, {
      title: 'Добавлено в корзину',
      key: 'cart-added',
      action: { label: 'Открыть корзину', onClick: () => navigate('/cart') },
    });
  }

  // готовый набор: одна кнопка добавляет все детали
  function addKit(title, parts) {
    parts.forEach((product) => addToCart(product.id));
    const count = cart.reduce((total, item) => total + item.qty, 0) + parts.length;
    const sum = parts.reduce((total, product) => total + product.price, 0);
    notify(`Набор «${title}» в корзине. Товаров: ${count}.${deliveryHint(sum)}`, {
      title: 'Добавлено в корзину',
      key: 'cart-added',
      action: { label: 'Открыть корзину', onClick: () => navigate('/cart') },
    });
  }

  function toggleFav(product) {
    const removing = favorites.includes(product.id);
    toggleFavorite(product.id);
    notify(`«${product.title}» ${removing ? 'удалён из избранного' : 'добавлен в избранное'}.`, { type: 'info', title: 'Избранное', key: 'favorites' });
  }

  return { addProduct, addKit, toggleFav };
}
