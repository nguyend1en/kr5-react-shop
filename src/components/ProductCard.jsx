import { Link } from 'react-router-dom';
import { useShop } from '../hooks/useShop.js';
import {
  formatPrice, getCategoryTitle, getDiscountPercent, getStatusText, imageUrl,
} from '../utils/productUtils.js';
import Icon from './Icon.jsx';

// Карточка товара. Получает товар через props и ничего не загружает сама.
export default function ProductCard({ product }) {
  const { addToCart, cart, favorites, toggleFavorite } = useShop();
  const discount = getDiscountPercent(product);
  const isFavorite = favorites.includes(product.id);
  const inCart = cart.find((item) => item.id === product.id);

  return (
    <article className={`card${product.isAvailable ? '' : ' card--muted'}`}>
      <div className="card__media">
        <picture>
          <source type="image/webp" srcSet={imageUrl(product, 480)} />
          <img src={imageUrl(product, 480, 'jpg')} alt={product.title} width="480" height="320" loading="lazy" />
        </picture>
        {discount > 0 && <span className="badge badge--sale">−{discount}%</span>}
        {discount === 0 && product.badge === 'hit' && <span className="badge">Хит</span>}
        {discount === 0 && product.badge === 'new' && <span className="badge badge--new">Новинка</span>}
        <button
          className={`fav-button${isFavorite ? ' fav-button--active' : ''}`}
          type="button"
          aria-pressed={isFavorite}
          aria-label={`${isFavorite ? 'Убрать из избранного' : 'В избранное'}: ${product.title}`}
          onClick={() => toggleFavorite(product.id)}
        >
          <Icon name="heart" />
        </button>
      </div>

      <div className="card__body">
        <p className="card__category">{getCategoryTitle(product.category)}</p>
        <h3 className="card__title">
          <Link to={`/catalog/${product.id}`}>{product.title}</Link>
        </h3>
        <p className="card__text">{product.description}</p>
        <p className="card__meta">
          <span className={`status${product.isAvailable ? ' status--ok' : ' status--off'}`}>{getStatusText(product)}</span>
          <span className="rating"><Icon name="star" size={14} /> {product.rating.toFixed(1)}</span>
        </p>
        <p className="card__price">
          {formatPrice(product.price)}
          {product.oldPrice > 0 && <s className="card__old-price">{formatPrice(product.oldPrice)}</s>}
        </p>
        <div className="card__actions">
          <Link className="button button--ghost" to={`/catalog/${product.id}`}>
            Подробнее<span className="visually-hidden"> о товаре {product.title}</span>
          </Link>
          <button
            className="button button--primary"
            type="button"
            disabled={!product.isAvailable}
            onClick={() => addToCart(product.id)}
          >
            {!product.isAvailable ? 'Нет в наличии' : inCart ? `В корзине · ${inCart.qty}` : 'В корзину'}
          </button>
        </div>
      </div>
    </article>
  );
}
