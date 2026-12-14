// API-слой: компоненты не знают, откуда приходят данные.
// Сейчас источник — public/products.json (mock). Чтобы подключить backend,
// достаточно указать адрес в переменной окружения VITE_API_URL
// (например, http://127.0.0.1:8080/api — учебный сервер на Go из папки server/).

const API_URL = import.meta.env.VITE_API_URL || '';
const MOCK_URL = `${import.meta.env.BASE_URL}products.json`;
const MOCK_DELAY = 400; // имитация сети, чтобы было видно состояние загрузки (скелетон)

export const dataSource = API_URL ? 'backend' : 'mock';

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

// для проверки обработки ошибки: добавьте к адресу страницы ?api-error
function shouldFail() {
  return new URLSearchParams(window.location.search).has('api-error');
}

async function request(url, signal) {
  // короткая пауза: если компонент сразу размонтировался (StrictMode, быстрый переход),
  // запрос отменяется до отправки и не засоряет вкладку Network
  await wait(API_URL ? 150 : MOCK_DELAY, signal);
  if (shouldFail()) throw new Error('Сервер не отвечает (имитация ошибки ?api-error)');
  const response = await fetch(url, { signal });
  if (!response.ok) {
    const error = new Error(`Ошибка загрузки: HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

let cache = [];

// последний загруженный каталог (для расчётов без повторного запроса)
export function getCachedProducts() {
  return cache;
}

// все товары
export async function getProducts({ signal } = {}) {
  const products = await request(API_URL ? `${API_URL}/products` : MOCK_URL, signal);
  cache = products;
  return products;
}

// один товар по id; null — товара нет
export async function getProductById(productId, { signal } = {}) {
  const id = Number(productId);
  if (!Number.isInteger(id) || id <= 0) return null;
  if (API_URL) {
    try {
      return await request(`${API_URL}/products/${id}`, signal);
    } catch (error) {
      if (error.status === 404) return null;
      throw error;
    }
  }
  const products = await getProducts({ signal });
  return products.find((product) => product.id === id) ?? null;
}
