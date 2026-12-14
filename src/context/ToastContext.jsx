import { useCallback, useMemo, useRef, useState } from 'react';
import { ToastContext } from './contexts.js';
import Toasts from '../components/Toasts.jsx';

// Уведомления из КР №4 на React: notify(text, { type, title, action, key, duration }).
// Одинаковые (с тем же key) объединяются со счётчиком ×N, на экране не больше 3 (на телефоне 2).
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  // dismiss — запустить анимацию ухода, remove — убрать из списка после неё
  const dismiss = useCallback((id) => {
    setToasts((list) => list.map((toast) => (toast.id === id ? { ...toast, leaving: true } : toast)));
  }, []);
  const remove = useCallback((id) => setToasts((list) => list.filter((toast) => toast.id !== id)), []);

  const notify = useCallback((text, options = {}) => {
    const limit = window.matchMedia('(min-width: 600px)').matches ? 3 : 2;
    setToasts((list) => {
      const same = options.key && list.find((toast) => toast.key === options.key && !toast.leaving);
      if (same) {
        return list.map((toast) => (toast === same ? { ...toast, text, count: toast.count + 1, bump: toast.bump + 1 } : toast));
      }
      const toast = {
        id: nextId.current++,
        type: options.type || 'success',
        title: options.title,
        text,
        key: options.key,
        action: options.action,
        duration: options.duration,
        count: 1,
        bump: 0,
        leaving: false,
      };
      const visible = [...list.filter((item) => !item.leaving), toast];
      // старые уведомления уходят, чтобы стопка не закрывала страницу
      const extra = visible.slice(0, Math.max(0, visible.length - limit)).map((item) => item.id);
      return [...list.map((item) => (extra.includes(item.id) ? { ...item, leaving: true } : item)), toast];
    });
  }, []);

  const value = useMemo(() => ({ notify }), [notify]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toasts toasts={toasts} onDismiss={dismiss} onRemove={remove} />
    </ToastContext.Provider>
  );
}
