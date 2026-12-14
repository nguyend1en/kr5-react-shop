import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import { getProductById, getProducts } from '../api/productsApi.js';

// Общая логика загрузки: loading пока ответ не пришёл для текущего запроса,
// error — текст ошибки, reload — повторная загрузка (кнопка «Повторить»).
function useRequest(load, deps) {
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify([...deps, attempt]);
  const [result, setResult] = useState({ key: null, data: null, error: '' });
  // useEffectEvent: функция загрузки всегда свежая, но не перезапускает эффект сама
  const runLoad = useEffectEvent((signal) => load(signal));

  useEffect(() => {
    const controller = new AbortController();
    runLoad(controller.signal)
      .then((data) => setResult({ key, data, error: '' }))
      .catch((error) => {
        if (error.name !== 'AbortError') setResult({ key, data: null, error: error.message });
      });
    // уход со страницы или новый запрос отменяет старую загрузку
    return () => controller.abort();
  }, [key]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  const loading = result.key !== key;
  return { data: loading ? null : result.data, loading, error: loading ? '' : result.error, reload };
}

// список товаров
export function useProducts() {
  const { data, loading, error, reload } = useRequest((signal) => getProducts({ signal }), []);
  return { products: data ?? [], loading, error, reload };
}

// один товар по id из адреса страницы; product = null, если товара нет
export function useProduct(productId) {
  const { data, loading, error, reload } = useRequest((signal) => getProductById(productId, { signal }), [productId]);
  return { product: data, loading, error, reload };
}
