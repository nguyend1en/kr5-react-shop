import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useShop } from '../hooks/useShop.js';
import Icon from './Icon.jsx';

const NAV = [
  { to: '/', label: 'Главная', end: true },
  { to: '/catalog', label: 'Каталог' },
  { to: '/favorites', label: 'Избранное' },
  { to: '/order', label: 'Заявка' },
];

export default function Header() {
  const { cartCount, favorites, theme, toggleTheme } = useShop();
  const { pathname } = useLocation();
  // меню запоминает, на какой странице его открыли: после перехода оно закрыто
  const [openOn, setOpenOn] = useState(null);
  const menuOpen = openOn === pathname;
  const setMenuOpen = (update) => setOpenOn((current) => ((typeof update === 'function' ? update(current === pathname) : update) ? pathname : null));

  return (
    <header className="header">
      <div className="container header__inner">
        <Link className="logo" to="/" aria-label="PINOUT — на главную">
          <span className="logo__mark" aria-hidden="true"><Icon name="chip" size={22} /></span>
          <span className="logo__text">PIN<span>OUT</span></span>
        </Link>

        <nav className={`nav${menuOpen ? ' nav--open' : ''}`} id="main-nav" aria-label="Основная навигация">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="nav__link">
              {item.label}
              {item.to === '/favorites' && favorites.length > 0 && <span className="nav__badge">{favorites.length}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="header__actions">
          <button
            className="icon-button"
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
          <NavLink className="icon-button cart-link" to="/cart" aria-label={`Корзина, товаров: ${cartCount}`}>
            <Icon name="cart" />
            {cartCount > 0 && <span className="cart-link__count" aria-hidden="true">{cartCount}</span>}
          </NavLink>
          <button
            className="icon-button menu-button"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
    </header>
  );
}
