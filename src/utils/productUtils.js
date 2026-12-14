// Функции для работы с товарами: формат цены, скидка, поиск, фильтры,
// сортировка, пагинация. Чистые функции — без React, их легко проверить.

export const CATEGORIES = {
  mcu: 'Микроконтроллеры',
  sbc: 'Raspberry Pi',
  sensors: 'Датчики и дисплеи',
  kits: 'Наборы',
};

export const SORT_OPTIONS = [
  { value: 'default', label: 'По умолчанию' },
  { value: 'price-asc', label: 'Сначала дешевле' },
  { value: 'price-desc', label: 'Сначала дороже' },
  { value: 'title-asc', label: 'По названию А–Я' },
  { value: 'rating-desc', label: 'По рейтингу' },
];

export const PRICE_OPTIONS = [
  { value: 0, label: 'Любая' },
  { value: 1000, label: 'до 1 000 ₽' },
  { value: 5000, label: 'до 5 000 ₽' },
];

export const PAGE_SIZE = 6;

export const DEFAULT_FILTERS = {
  query: '',
  category: 'all',
  maxPrice: 0,
  wifi: false,
  ble: false,
  inStock: false,
  onlyFavs: false,
  sort: 'default',
};

export function getCategoryTitle(categoryId) {
  return CATEGORIES[categoryId] || 'Другое';
}

// 8490 -> «8 490 ₽»
export function formatRub(value) {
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

// фильтрация: товар остаётся, если подходит под все условия
export function filterProducts(products, filters, favIds = []) {
  const query = filters.query.trim().toLowerCase();
  return products.filter((item) => {
    if (query && !item.title.toLowerCase().includes(query)) return false;
    if (filters.category !== 'all' && item.category !== filters.category) return false;
    if (filters.maxPrice && item.price > filters.maxPrice) return false;
    if (filters.wifi && !item.tags.includes('wifi')) return false;
    if (filters.ble && !item.tags.includes('ble')) return false;
    if (filters.inStock && !item.isAvailable) return false;
    if (filters.onlyFavs && !favIds.includes(item.id)) return false;
    return true;
  });
}

const SORTERS = {
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  'title-asc': (a, b) => a.title.localeCompare(b.title, 'ru'),
  'rating-desc': (a, b) => b.rating - a.rating,
};

export function isSort(value) {
  return value in SORTERS;
}

// сортировка копии массива — исходный массив и состояние React не меняются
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

// путь к файлам из папки public с учётом адреса сайта (/ или /kr5-react-shop/)
export function publicUrl(path) {
  return `${import.meta.env.BASE_URL}${path}`;
}

export function imageUrl(product, size = 480, format = 'jpg') {
  return publicUrl(`images/products/${product.slug}-${size}.${format}`);
}
