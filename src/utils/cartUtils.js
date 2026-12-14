// Расчёт корзины: количество, сумма, скидка по промокоду, доставка, итог.

export const MAX_QTY = 10;
export const FREE_DELIVERY_FROM = 5000;
export const DELIVERY_PRICE = 300;

export const PROMOS = {
  ESP10: { title: '−10% на заказ', percent: 10, minTotal: 0 },
  PINOUT500: { title: '−500 ₽ от 3 000 ₽', amount: 500, minTotal: 3000 },
};

// строки корзины: { product, qty, sum } — данные товара берутся из каталога
export function getCartLines(items, products) {
  return items
    .map((item) => {
      const product = products.find((p) => p.id === item.id);
      return product ? { product, qty: item.qty, sum: product.price * item.qty } : null;
    })
    .filter(Boolean);
}

export function calcCart(lines, promoCode) {
  const count = lines.reduce((total, line) => total + line.qty, 0);
  const subtotal = lines.reduce((total, line) => total + line.sum, 0);
  const promo = PROMOS[promoCode];
  let discount = 0;
  if (promo && subtotal >= promo.minTotal) {
    discount = promo.percent ? Math.round((subtotal * promo.percent) / 100) : promo.amount;
  }
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_PRICE;
  return {
    count,
    subtotal,
    discount,
    delivery,
    total: subtotal - discount + delivery,
    toFreeDelivery: Math.max(0, FREE_DELIVERY_FROM - subtotal),
    promoApplied: Boolean(promo && discount > 0),
  };
}

// проверка промокода: возвращает текст ошибки или пустую строку
export function checkPromo(code, subtotal) {
  const promo = PROMOS[code];
  if (!code) return 'Введите промокод';
  if (!promo) return 'Такого промокода нет';
  if (subtotal < promo.minTotal) return `Промокод действует от ${promo.minTotal.toLocaleString('ru-RU')} ₽`;
  return '';
}
