import { Link } from 'react-router-dom';
import { CATEGORIES } from '../utils/productUtils.js';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <p className="footer__brand">PIN<span>OUT</span></p>
          <p className="footer__text">Учебный интернет-магазин электронных компонентов. КР №5 — SPA на React.</p>
        </div>
        <nav aria-label="Категории">
          <p className="footer__title">Категории</p>
          <ul className="footer__list">
            {CATEGORIES.map((category) => (
              <li key={category.id}><Link to={`/category/${category.id}`}>{category.title}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="footer__title">Контакты</p>
          <ul className="footer__list">
            <li><a href="tel:+79251080380">+7 (925) 108-03-80</a></li>
            <li><a href="mailto:hello@pinout.example">hello@pinout.example</a></li>
          </ul>
        </div>
      </div>
      <p className="container footer__copy">Нгуен Динь Зьен · ЭФБО-07-25 · данные и контакты демонстрационные</p>
    </footer>
  );
}
