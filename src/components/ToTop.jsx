import { useEffect, useState } from 'react';

// Кнопка «Наверх» в виде микросхемы: появляется после 600px прокрутки,
// заливка корпуса следует за CSS-переменной --progress (её пишет Layout).
export default function ToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function handleClick(event) {
    event.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    document.querySelector('.site-header__logo')?.focus({ preventScroll: true });
  }

  return (
    <a className={`to-top${visible ? ' is-visible' : ''}`} href="#top" aria-label="Наверх" onClick={handleClick}>
      <svg className="to-top__chip" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <g className="to-top__pin to-top__pin--left"><rect x="4" y="16" width="10" height="4" rx="1" /><rect x="4" y="26" width="10" height="4" rx="1" /><rect x="4" y="36" width="10" height="4" rx="1" /><rect x="4" y="46" width="10" height="4" rx="1" /></g>
        <g className="to-top__pin to-top__pin--right"><rect x="50" y="16" width="10" height="4" rx="1" /><rect x="50" y="26" width="10" height="4" rx="1" /><rect x="50" y="36" width="10" height="4" rx="1" /><rect x="50" y="46" width="10" height="4" rx="1" /></g>
        <rect className="to-top__body" x="13" y="8" width="38" height="48" rx="5" />
        <rect className="to-top__fill" x="14.5" y="9.5" width="35" height="45" rx="4" />
        <path className="to-top__notch" d="M27 8.8a5 5 0 0 0 10 0z" />
        <path className="to-top__arrow" d="M32 44V22M24 30l8-8 8 8" />
      </svg>
    </a>
  );
}
