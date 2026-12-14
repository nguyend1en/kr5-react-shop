import { Link } from 'react-router-dom';
import { useShop } from '../hooks/useShop.js';
import { useCartActions } from '../hooks/useCartActions.js';
import SvgIcon from './SvgIcon.jsx';
import { pulse } from '../utils/pulse.js';
import { formatRub, getCategoryTitle, getDiscountPercent, imageUrl } from '../utils/productUtils.js';

const CARD_SIZES = '(min-width: 1280px) 280px, (min-width: 1024px) 30vw, 50vw';

export function ProductPicture({ product, className, sizes, width, height, eager }) {
  return (
    <picture>
      <source type="image/webp" srcSet={`${imageUrl(product, 480, 'webp')} 480w, ${imageUrl(product, 960, 'webp')} 960w`} sizes={sizes} />
      <img
        alt={product.title}
        className={className}
        src={imageUrl(product, width)}
        srcSet={`${imageUrl(product, 480)} 480w, ${imageUrl(product, 960)} 960w`}
        sizes={sizes}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </picture>
  );
}

export function ProductBadge({ product }) {
  const discount = getDiscountPercent(product);
  if (!product.isAvailable) return <span className="product-card__badge product-card__badge--muted">Нет в наличии</span>;
  if (discount) return <span className="product-card__badge"><span className="visually-hidden">Скидка </span>−{discount}%</span>;
  if (product.badge === 'hit') return <span className="product-card__badge product-card__badge--hit">Хит</span>;
  if (product.badge === 'new') return <span className="product-card__badge product-card__badge--new">Новинка</span>;
  return null;
}

// Карточка товара в разметке КР №4. Получает товар через props.
export default function ProductCard({ product }) {
  const { favorites } = useShop();
  const { addProduct, toggleFav } = useCartActions();
  const discount = getDiscountPercent(product);
  const isFav = favorites.includes(product.id);

  const classes = ['product-card'];
  if (product.badge === 'hit') classes.push('product-card--hit');
  if (discount) classes.push('product-card--discount');
  if (!product.isAvailable) classes.push('product-card--unavailable');

  return (
    <article className={classes.join(' ')}>
      <button className="product-card__fav" type="button" aria-pressed={isFav} onClick={() => toggleFav(product)}>
        <SvgIcon id="icon-heart" className="product-card__fav-icon" />
        <span className="visually-hidden">В избранное: {product.title}</span>
      </button>
      <ProductBadge product={product} />
      <ProductPicture product={product} className="product-card__image" sizes={CARD_SIZES} width={480} height={320} />
      <p className="product-card__category">{getCategoryTitle(product.category)}</p>
      <h3 className="product-card__title">{product.title}</h3>
      <p className="product-card__description">{product.description}</p>
      <ul className="product-card__specs" aria-label="Кратко о товаре">
        {product.specs.map((spec) => <li className="product-card__spec" key={spec}>{spec}</li>)}
      </ul>
      <p className="product-card__rating">
        <span className="product-card__star" aria-hidden="true">★</span>
        <span className="visually-hidden">Рейтинг </span>{product.rating.toFixed(1)}<span className="visually-hidden"> из 5</span>
      </p>
      <p className="product-card__price">
        {formatRub(product.price)}
        {product.oldPrice > 0 && <> <s className="product-card__old-price"><span className="visually-hidden">Старая цена: </span>{formatRub(product.oldPrice)}</s></>}
      </p>
      <div className="product-card__actions">
        <Link className="button button--secondary" to={`/catalog/${product.id}`}>
          Подробнее<span className="visually-hidden"> о товаре «{product.title}»</span>
        </Link>
        {product.isAvailable ? (
          <button
            className="button button--primary product-card__cart"
            type="button"
            onClick={(event) => { addProduct(product); pulse(event.currentTarget); }}
          >
            В корзину<span className="visually-hidden"> «{product.title}»</span>
          </button>
        ) : (
          <button className="button button--primary product-card__cart" type="button" disabled>Нет в наличии</button>
        )}
      </div>
    </article>
  );
}
