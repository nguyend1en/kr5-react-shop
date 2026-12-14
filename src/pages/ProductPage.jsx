import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useProduct, useProducts } from '../hooks/useProducts.js';
import { useShop } from '../hooks/useShop.js';
import { useCartActions } from '../hooks/useCartActions.js';
import { ProductBadge, ProductPicture } from '../components/ProductCard.jsx';
import { pulse } from '../utils/pulse.js';
import ProductList from '../components/ProductList.jsx';
import Esp32Extras from '../components/Esp32Extras.jsx';
import QuickOrderDialog from '../components/QuickOrderDialog.jsx';
import SvgIcon from '../components/SvgIcon.jsx';
import { Breadcrumbs, EmptyState, ErrorMessage } from '../components/StatusViews.jsx';
import { formatRub, getCategoryTitle, getDiscountPercent } from '../utils/productUtils.js';

// Страница товара: id берётся из параметра маршрута /catalog/:productId (useParams).
export default function ProductPage() {
  const { productId } = useParams();
  const { product, loading, error, reload } = useProduct(productId);
  const { products } = useProducts();
  const { favorites } = useShop();
  const { addProduct, toggleFav } = useCartActions();
  const [dialogOpen, setDialogOpen] = useState(false);

  if (loading) {
    return (
      <div className="product-detail product-detail--loading" role="status" aria-live="polite">
        <span className="visually-hidden">Загрузка товара…</span>
        <div className="skeleton skeleton--hero" aria-hidden="true" />
        <div aria-hidden="true">
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--line skeleton--short" />
          <div className="skeleton skeleton--button" />
        </div>
      </div>
    );
  }

  if (error) return <ErrorMessage titleAs="h1" message={error} onRetry={reload} />;

  if (!product) {
    return (
      <>
        <Breadcrumbs items={[{ to: '/', label: 'Главная' }, { to: '/catalog', label: 'Каталог' }, { label: 'Товар не найден' }]} />
        <EmptyState titleAs="h1" title="Товар не найден" text={`Товара с номером «${productId}» нет в каталоге. Возможно, ссылка устарела.`} action={{ to: '/catalog', label: 'Вернуться в каталог' }} />
      </>
    );
  }

  const discount = getDiscountPercent(product);
  const isFav = favorites.includes(product.id);
  const similar = product.id === 1
    ? products.filter((item) => [4, 3, 5].includes(item.id))
    : products.filter((item) => item.id !== product.id && item.isAvailable).slice(0, 3);

  return (
    <>
      <Breadcrumbs items={[
        { to: '/', label: 'Главная' },
        { to: `/category/${product.category}`, label: getCategoryTitle(product.category) },
        { label: product.title },
      ]} />

      <article className="product-detail">
        <div className="product-detail__media">
          <ProductBadge product={product} />
          <ProductPicture product={product} className="product-detail__image"
            sizes="(min-width: 1024px) 640px, (min-width: 768px) 50vw, 100vw" width={960} height={640} eager />
        </div>
        <div className="product-detail__info">
          <p className="product-detail__category">{getCategoryTitle(product.category)}</p>
          <h1 className="product-detail__title">{product.title}</h1>
          <p className="product-card__rating">
            <span className="product-card__star" aria-hidden="true">★</span> {product.rating.toFixed(1)} из 5
          </p>
          <p className="product-detail__description">{product.description}</p>
          <ul className="product-card__specs" aria-label="Кратко о товаре">
            {product.specs.map((spec) => <li className="product-card__spec" key={spec}>{spec}</li>)}
          </ul>
          <p className="product-detail__price">
            {formatRub(product.price)}
            {product.oldPrice > 0 && <> <s className="product-card__old-price"><span className="visually-hidden">Старая цена: </span>{formatRub(product.oldPrice)}</s></>}
          </p>
          {discount > 0 && <p className="product-detail__discount">Скидка {discount}% — экономия {formatRub(product.oldPrice - product.price)}</p>}
          <p className={`product-detail__status product-detail__status--${product.isAvailable ? 'available' : 'unavailable'}`}>
            {product.isAvailable ? 'В наличии' : 'Нет в наличии — сообщим, когда появится'}
          </p>
          <div className="product-detail__actions">
            <button className="button button--primary product-detail__cart" type="button" disabled={!product.isAvailable}
              onClick={(event) => { addProduct(product); pulse(event.currentTarget); }}>В корзину</button>
            <button className="button button--secondary product-detail__button" type="button" disabled={!product.isAvailable}
              onClick={() => setDialogOpen(true)}>Купить в один клик</button>
            <button className="catalog__fav-filter" type="button" aria-pressed={isFav} onClick={() => toggleFav(product)}>
              <SvgIcon id="icon-heart" size={18} /> {isFav ? 'В избранном' : 'В избранное'}
            </button>
          </div>
          <p className="product-detail__links">
            <Link className="cart-summary__back" to={`/order?product=${product.id}`}>Оформить заказ с консультацией</Link>
            <Link className="cart-summary__back" to="/catalog">← Назад в каталог</Link>
          </p>
        </div>
      </article>

      <section className="section" aria-labelledby="specs-title">
        <h2 className="section__title" id="specs-title">Характеристики</h2>
        <div className="table-wrap" role="region" aria-labelledby="specs-caption" tabIndex={0}>
          <table className="data-table">
            <caption className="data-table__caption" id="specs-caption">Характеристики: {product.title}</caption>
            <tbody>
              <tr className="data-table__row"><th className="data-table__row-head" scope="row">Категория</th><td className="data-table__cell">{getCategoryTitle(product.category)}</td></tr>
              {product.specs.map((spec, index) => (
                <tr className="data-table__row" key={spec}><th className="data-table__row-head" scope="row">{index === 0 ? 'Особенности' : ''}</th><td className="data-table__cell">{spec}</td></tr>
              ))}
              <tr className="data-table__row"><th className="data-table__row-head" scope="row">Рейтинг</th><td className="data-table__cell">{product.rating.toFixed(1)} из 5</td></tr>
              <tr className="data-table__row"><th className="data-table__row-head" scope="row">Наличие</th><td className="data-table__cell">{product.isAvailable ? 'В наличии' : 'Нет в наличии'}</td></tr>
              <tr className="data-table__row"><th className="data-table__row-head" scope="row">Гарантия</th><td className="data-table__cell">12 месяцев</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      {product.id === 1 && <Esp32Extras />}

      {similar.length > 0 && (
        <section className="section" aria-labelledby="similar-title">
          <h2 className="section__title" id="similar-title" data-reveal>{product.id === 1 ? 'С этим покупают' : 'Другие товары'}</h2>
          <ProductList products={similar} />
        </section>
      )}

      <QuickOrderDialog product={product} open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </>
  );
}
