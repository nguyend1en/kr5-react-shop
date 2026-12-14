// Функции для работы с товарами: формат цены, скидка, поиск, фильтр,
// сортировка, пагинация. Чистые функции — без React, их легко проверить.

export const CATEGORIES = [
  { id: 'mcu', title: 'Микроконтроллеры', text: 'ESP32, Arduino, Raspberry Pi Pico' },
  { id: 'sbc', title: 'Raspberry Pi', text: 'Одноплатные компьютеры и камеры' },
  { id: 'sensors', title: 'Датчики и дисплеи', text: 'Температура, давление, OLED' },
  { id: 'kits', title: 'Наборы', text: 'Всё для первого проекта' },
];

export const SORT_OPTIONS = [
  { value: 'default', label: 'По умолчанию' },
  { value: 'price-asc', label: 'Сначала дешевле' },
  { value: 'price-desc', label: 'Сначала дороже' },
  { value: 'title-asc', label: 'По названию А–Я' },
  { value: 'rating-desc', label: 'По рейтингу' },
];

export const PAGE_SIZE = 6;

export function getCategoryTitle(categoryId) {
  const category = CATEGORIES.find((item) => item.id === categoryId);
  return category ? category.title : 'Другое';
}

// 8490 -> «8 490 ₽»
export function formatPrice(value) {
  return `${Number(value).toLocaleString('ru-RU')} ₽`;
}

// 1 товар, 2 товара, 5 товаров
export function plural(count, forms) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1];
  return forms[2];
}

// скидка в процентах по старой цене
export function getDiscountPercent(product) {
  if (!product.oldPrice || product.oldPrice <= product.price) return 0;
  return Math.round((1 - product.price / product.oldPrice) * 100);
}

export function getStatusText(product) {
  return product.isAvailable ? 'В наличии' : 'Нет в наличии';
}

// поиск, категория, наличие, избранное — товар остаётся, если подходит под все условия
export function filterProducts(products, { query = '', category = 'all', onlyAvailable = false, favoriteIds = null }) {
  const text = query.trim().toLowerCase();
  return products.filter((product) => {
    if (text && !product.title.toLowerCase().includes(text)) return false;
    if (category !== 'all' && product.category !== category) return false;
    if (onlyAvailable && !product.isAvailable) return false;
    if (favoriteIds && !favoriteIds.includes(product.id)) return false;
    return true;
  });
}

const SORTERS = {
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  'title-asc': (a, b) => a.title.localeCompare(b.title, 'ru'),
  'rating-desc': (a, b) => b.rating - a.rating,
};

// сортировка копии массива: исходный массив и состояние React не меняются
export function sortProducts(products, sort) {
  const sorter = SORTERS[sort];
  return sorter ? [...products].sort(sorter) : [...products];
}

// товары одной страницы
export function paginate(items, page, pageSize = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), pages);
  const start = (current - 1) * pageSize;
  return { pages, current, items: items.slice(start, start + pageSize) };
}

export function imageUrl(product, size = 480, format = 'webp') {
  return `${import.meta.env.BASE_URL}images/products/${product.slug}-${size}.${format}`;
}
