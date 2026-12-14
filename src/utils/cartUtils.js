// Расчёт заказа из КР №4: товары, скидка на товары, промокод, доставка, итог.

export const MAX_QTY = 10;
export const FREE_DELIVERY_FROM = 5000;

export const DELIVERY = {
  courier: { label: 'Курьер по Москве', price: 300, note: '300 ₽, от 5 000 ₽ — бесплатно' },
  pickup: { label: 'Пункт выдачи на Мясницкой', price: 0, note: 'бесплатно' },
  locker: { label: 'Постамат или почта', price: 150, note: '150 ₽, от 5 000 ₽ — бесплатно' },
};

export const PROMOS = {
  ESP10: { label: 'ESP10 (−10%)', percent: 10, minTotal: 0 },
  PINOUT500: { label: 'PINOUT500 (−500 ₽)', amount: 500, minTotal: 3000 },
};

export const PAYMENTS = {
  card: 'Карта онлайн',
  sbp: 'СБП',
  cash: 'При получении',
  invoice: 'Счёт для организации',
};

// строки корзины: { product, qty } — цена и название берутся из каталога
export function getCartLines(cart, products) {
  return cart
    .map((item) => {
      const product = products.find((p) => p.id === item.id);
      return product ? { product, qty: item.qty } : null;
    })
    .filter(Boolean);
}

// все суммы заказа в одном месте — их используют корзина, оформление и история заказов
export function calcTotals(lines, checkout) {
  const qty = lines.reduce((sum, line) => sum + line.qty, 0);
  const full = lines.reduce((sum, line) => sum + (line.product.oldPrice || line.product.price) * line.qty, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const promo = PROMOS[checkout.promo];
  let promoDiscount = 0;
  if (promo && subtotal >= promo.minTotal) {
    promoDiscount = promo.percent ? Math.round((subtotal * promo.percent) / 100) : promo.amount;
  }
  const delivery = DELIVERY[checkout.delivery] || DELIVERY.courier;
  const deliveryFree = subtotal >= FREE_DELIVERY_FROM || subtotal === 0;
  const deliveryCost = deliveryFree ? 0 : delivery.price;
  return {
    qty,
    full,
    productDiscount: full - subtotal,
    subtotal,
    promo: promo && promoDiscount > 0 ? promo : null,
    promoDiscount,
    delivery,
    deliveryCost,
    freeLeft: Math.max(FREE_DELIVERY_FROM - subtotal, 0),
    total: Math.max(subtotal - promoDiscount, 0) + deliveryCost,
  };
}
