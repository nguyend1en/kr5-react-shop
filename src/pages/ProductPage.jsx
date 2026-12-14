import { Link, useParams } from 'react-router-dom';
import { useProduct } from '../hooks/useProducts.js';
import { useShop } from '../hooks/useShop.js';
import { EmptyState, ErrorMessage } from '../components/StatusViews.jsx';
import Icon from '../components/Icon.jsx';
import {
  formatPrice, getCategoryTitle, getDiscountPercent, getStatusText, imageUrl,
} from '../utils/productUtils.js';

// Страница товара: id берётся из параметра маршрута /catalog/:productId.
export default function ProductPage() {
  const { productId } = useParams();
  const { product, loading, error, reload } = useProduct(productId);
  const { addToCart, cart, favorites, toggleFavorite } = useShop();

  if (loading) {
    return (
      <section className="container page" role="status" aria-live="polite">
        <div className="product-page product-page--loading" aria-hidden="true">
          <div className="skeleton skeleton--hero" />
          <div>
            <div className="skeleton skeleton--line" />
            <div className="skeleton skeleton--line skeleton--short" />
            <div className="skeleton skeleton--button" />
          </div>
        </div>
        <span className="visually-hidden">Загрузка товара…</span>
      </section>
    );
  }

  if (error) {
    return <section className="container page"><ErrorMessage titleAs="h1" message={error} onRetry={reload} /></section>;
  }

  if (!product) {
    return (
      <section className="container page">
        <EmptyState titleAs="h1" title="Товар не найден" text={`Товара с номером «${productId}» нет в каталоге. Возможно, ссылка устарела.`} action={{ to: '/catalog', label: 'Вернуться в каталог' }} />
      </section>
    );
  }

  const discount = getDiscountPercent(product);
  const inCart = cart.find((item) => item.id === product.id);
  const isFavorite = favorites.includes(product.id);

  return (
    <section className="container page" aria-labelledby="product-title">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <Link to="/catalog">Каталог</Link>
        <Link to={`/category/${product.category}`}>{getCategoryTitle(product.category)}</Link>
        <span aria-current="page">{product.title}</span>
      </nav>

      <article className="product-page">
        <div className="product-page__media">
          <picture>
            <source type="image/webp" srcSet={`${imageUrl(product, 480)} 480w, ${imageUrl(product, 960)} 960w`} sizes="(min-width: 900px) 560px, 100vw" />
            <img src={imageUrl(product, 960, 'jpg')} alt={product.title} width="960" height="640" />
          </picture>
          {discount > 0 && <span className="badge badge--sale">−{discount}%</span>}
        </div>

        <div className="product-page__info">
          <p className="card__category">{getCategoryTitle(product.category)}</p>
          <h1 className="product-page__title" id="product-title">{product.title}</h1>
          <p className="card__meta">
            <span className={`status${product.isAvailable ? ' status--ok' : ' status--off'}`}>{getStatusText(product)}</span>
            <span className="rating"><Icon name="star" size={14} /> {product.rating.toFixed(1)} из 5</span>
          </p>
          <p className="product-page__text">{product.description}</p>

          <p className="product-page__price">
            {formatPrice(product.price)}
            {product.oldPrice > 0 && <s className="card__old-price">{formatPrice(product.oldPrice)}</s>}
          </p>
          {discount > 0 && <p className="product-page__discount">Скидка {discount}% — экономия {formatPrice(product.oldPrice - product.price)}</p>}

          <div className="product-page__actions">
            <button className="button button--primary" type="button" disabled={!product.isAvailable} onClick={() => addToCart(product.id)}>
              {!product.isAvailable ? 'Нет в наличии' : inCart ? `В корзине · ${inCart.qty} шт.` : 'Добавить в корзину'}
            </button>
            <Link className="button button--ghost" to={`/order?product=${product.id}`}>Оставить заявку</Link>
            <button className={`fav-button fav-button--inline${isFavorite ? ' fav-button--active' : ''}`} type="button"
              aria-pressed={isFavorite} onClick={() => toggleFavorite(product.id)}>
              <Icon name="heart" /> {isFavorite ? 'В избранном' : 'В избранное'}
            </button>
          </div>

          <h2 className="product-page__subtitle">Характеристики</h2>
          <dl className="specs">
            <div><dt>Категория</dt><dd>{getCategoryTitle(product.category)}</dd></div>
            {product.specs.map((spec, index) => (
              <div key={spec}><dt>{index === 0 ? 'Особенности' : ''}</dt><dd>{spec}</dd></div>
            ))}
            <div><dt>Рейтинг</dt><dd>{product.rating.toFixed(1)} из 5</dd></div>
            <div><dt>Гарантия</dt><dd>12 месяцев</dd></div>
          </dl>

          <Link className="back-link" to="/catalog"><Icon name="back" size={18} /> Назад в каталог</Link>
        </div>
      </article>
    </section>
  );
}
