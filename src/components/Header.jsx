import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useShop } from '../hooks/useShop.js';
import { useAccount } from '../hooks/useAccount.js';
import SvgIcon from './SvgIcon.jsx';

const NAV = [
  { to: '/', label: 'Главная', end: true },
  { to: '/catalog', label: 'Каталог' },
  { to: '/#kits', label: 'Наборы', hash: true },
  { to: '/favorites', label: 'Избранное' },
  { to: '/order', label: 'Заявка' },
  { to: '/contacts', label: 'Контакты' },
];

export default function Header() {
  const { cartCount, favorites, theme, toggleTheme } = useShop();
  const { user } = useAccount();
  const { pathname, hash } = useLocation();
  // меню запоминает страницу, на которой его открыли: после перехода оно закрыто
  const [openOn, setOpenOn] = useState(null);
  const menuOpen = openOn === pathname + hash;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Esc закрывает меню
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setOpenOn(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <>
      <div className="topbar">
        <div className="topbar__inner">
          <p className="topbar__text">Отправка в день заказа до 16:00 · бесплатно от 5 000 ₽</p>
          <a className="topbar__phone" href="tel:+79251080380">+7 (925) 108-03-80</a>
        </div>
      </div>
      <header className={`site-header${scrolled ? ' site-header--scrolled' : ''}`} id="top">
        <div className="site-header__inner">
          <Link className="site-header__logo" to="/" aria-label="PINOUT — на главную">
            <svg className="logo-mark" viewBox="0 0 64 64" width="36" height="36" aria-hidden="true" focusable="false"><use href="#logo-mark" /></svg>
            <span className="site-header__name">PIN<span className="site-header__name-accent">OUT</span></span>
          </Link>
          <div className="header-actions">
            <button
              className="header-actions__link theme-toggle"
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
              title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            >
              <SvgIcon id={theme === 'dark' ? 'icon-sun' : 'icon-moon'} size={22} strokeWidth={2} className="header-actions__icon" />
            </button>
            <Link className="header-actions__link" to="/cart">
              <SvgIcon id="icon-bag" size={22} strokeWidth={2} className="header-actions__icon" />
              <span className="header-actions__text">Корзина</span>
              <span className="header-actions__count" key={cartCount}>
                <span className="visually-hidden">, товаров: </span>
                <span className="header-actions__count-value">{cartCount}</span>
              </span>
            </Link>
            <Link className="header-actions__link" to="/account">
              <SvgIcon id="icon-user" size={22} strokeWidth={2} className="header-actions__icon" />
              <span className="header-actions__text">{user ? user.name : 'Войти'}</span>
            </Link>
          </div>
          <nav className={`site-nav${menuOpen ? ' site-nav--open' : ''}`} aria-label="Основная навигация">
            <button
              className="site-nav__toggle"
              type="button"
              aria-expanded={menuOpen}
              aria-controls="site-nav-list"
              onClick={() => setOpenOn(menuOpen ? null : pathname + hash)}
            >
              <span className="site-nav__toggle-icon" aria-hidden="true" />
              <span className="site-nav__toggle-text">Меню</span>
            </button>
            <ul className="site-nav__list" id="site-nav-list">
              {NAV.map((item) => (
                <li className="site-nav__item" key={item.to}>
                  {item.hash ? (
                    <Link className="site-nav__link" to={item.to}>{item.label}</Link>
                  ) : (
                    <NavLink
                      className={({ isActive }) => `site-nav__link${isActive ? ' site-nav__link--active' : ''}`}
                      to={item.to}
                      end={item.end}
                    >
                      {item.label}
                      {item.to === '/favorites' && favorites.length > 0 && <span className="site-nav__badge">{favorites.length}</span>}
                    </NavLink>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
    </>
  );
}
