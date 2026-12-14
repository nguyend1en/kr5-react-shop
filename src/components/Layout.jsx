import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sprite from './Sprite.jsx';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ToTop from './ToTop.jsx';
import Chat from './Chat.jsx';
import { useToast } from '../hooks/useToast.js';

// Каркас всех страниц из КР №3–4: шапка, содержимое маршрута (<Outlet />), подвал,
// кнопка «Наверх», чат. Здесь же общие эффекты: прокрутка при смене страницы,
// полоса прогресса, появление блоков [data-reveal], сообщения об офлайне.
export default function Layout() {
  const { pathname, hash } = useLocation();
  const mainRef = useRef(null);
  const { notify } = useToast();

  // новая страница — с начала; ссылка с #якорем — к нужному блоку
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return undefined;
    }
    const timer = setTimeout(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
    }, 80);
    return () => clearTimeout(timer);
  }, [pathname, hash]);

  // доля прокрутки 0..1 → CSS-переменная --progress (полоса сверху и кнопка «Наверх»)
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      document.documentElement.style.setProperty('--progress', ratio.toFixed(3));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // плавное появление блоков с атрибутом data-reveal (и тех, что React дорисует позже)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const main = mainRef.current;
    const showAll = () => main.querySelectorAll('[data-reveal]').forEach((item) => item.classList.add('is-visible'));
    if (reduce || !('IntersectionObserver' in window)) {
      showAll();
      const mutation = new MutationObserver(showAll);
      mutation.observe(main, { childList: true, subtree: true });
      return () => mutation.disconnect();
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    const watch = () => main.querySelectorAll('[data-reveal]:not(.is-visible)').forEach((item) => observer.observe(item));
    watch();
    const mutation = new MutationObserver(watch);
    mutation.observe(main, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutation.disconnect();
    };
  }, []);

  // потеря и восстановление соединения
  useEffect(() => {
    const offline = () => notify('Нет подключения к интернету. Корзина и избранное сохранятся в браузере.', { type: 'warning', title: 'Офлайн' });
    const online = () => notify('Соединение восстановлено.', { type: 'success', title: 'Снова онлайн' });
    window.addEventListener('offline', offline);
    window.addEventListener('online', online);
    return () => {
      window.removeEventListener('offline', offline);
      window.removeEventListener('online', online);
    };
  }, [notify]);

  return (
    <>
      <Sprite />
      <a className="skip-link" href="#main">Перейти к основному содержимому</a>
      <div className="scroll-progress" aria-hidden="true"><span className="scroll-progress__bar" /></div>
      <Header />
      <main id="main" tabIndex={-1} ref={mainRef}>
        <Outlet />
      </main>
      <Footer />
      <ToTop />
      <Chat />
    </>
  );
}
