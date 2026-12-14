import { Link } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts.js';
import ProductList from '../components/ProductList.jsx';
import { ErrorMessage, ProductSkeleton } from '../components/StatusViews.jsx';
import Icon from '../components/Icon.jsx';
import { CATEGORIES } from '../utils/productUtils.js';

const FEATURES = [
  { title: 'Отправка в день заказа', text: 'Заказы до 16:00 уходят сегодня' },
  { title: 'Бесплатная доставка', text: 'При заказе от 5 000 ₽' },
  { title: 'Гарантия 12 месяцев', text: 'На все платы и датчики' },
];

export default function HomePage() {
  const { products, loading, error, reload } = useProducts();
  // популярное: товары в наличии с самым высоким рейтингом
  const popular = [...products].filter((p) => p.isAvailable).sort((a, b) => b.rating - a.rating).slice(0, 4);

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <p className="eyebrow">// электроника для мейкеров</p>
          <h1 className="hero__title">Платы, датчики и наборы <span>для ваших проектов</span></h1>
          <p className="hero__text">ESP32, Arduino, Raspberry Pi и всё, что нужно, чтобы собрать первое устройство за выходные.</p>
          <div className="hero__actions">
            <Link className="button button--primary" to="/catalog">Открыть каталог</Link>
            <Link className="button button--ghost" to="/order">Оставить заявку</Link>
          </div>
          <ul className="features">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="features__item">
                <strong>{feature.title}</strong>
                <span>{feature.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container section" aria-labelledby="cat-title">
        <h2 className="section__title" id="cat-title">Категории</h2>
        <ul className="categories">
          {CATEGORIES.map((category) => (
            <li key={category.id}>
              <Link className="category" to={`/category/${category.id}`}>
                <Icon name="chip" size={28} />
                <span className="category__title">{category.title}</span>
                <span className="category__text">{category.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container section" aria-labelledby="pop-title">
        <div className="section__head">
          <h2 className="section__title" id="pop-title">Популярное</h2>
          <Link className="section__link" to="/catalog?sort=rating-desc">Все товары →</Link>
        </div>
        {loading && <ProductSkeleton count={4} />}
        {!loading && error && <ErrorMessage message={error} onRetry={reload} />}
        {!loading && !error && <ProductList products={popular} columns={4} />}
      </section>
    </>
  );
}
