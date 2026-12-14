import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts.js';
import { useShop } from '../hooks/useShop.js';
import { EmptyState, ErrorMessage } from '../components/StatusViews.jsx';
import Icon from '../components/Icon.jsx';
import {
  FREE_DELIVERY_FROM, MAX_QTY, PROMOS, calcCart, checkPromo, getCartLines,
} from '../utils/cartUtils.js';
import { formatPrice, imageUrl, plural } from '../utils/productUtils.js';

export default function CartPage() {
  const { products, loading, error, reload } = useProducts();
  const { cart, setQty, removeFromCart, restoreItem, clearCart, promo, setPromo } = useShop();
  const [promoInput, setPromoInput] = useState(promo);
  const [promoMessage, setPromoMessage] = useState('');
  const [removed, setRemoved] = useState(null); // последний удалённый товар — для «Отменить»

  const lines = useMemo(() => getCartLines(cart, products), [cart, products]);
  const totals = calcCart(lines, promo);

  function handleRemove(line) {
    const index = cart.findIndex((item) => item.id === line.product.id);
    setRemoved({ item: cart[index], index, title: line.product.title });
    removeFromCart(line.product.id);
  }

  function handlePromo(event) {
    event.preventDefault();
    const code = promoInput.trim().toUpperCase();
    const message = checkPromo(code, totals.subtotal);
    if (message) {
      setPromoMessage(message);
      setPromo('');
      return;
    }
    setPromo(code);
    setPromoInput(code);
    setPromoMessage(`Промокод применён: ${PROMOS[code].title}`);
  }

  if (loading) {
    return <section className="container page" role="status"><p className="catalog__count">Загрузка корзины…</p></section>;
  }
  if (error) {
    return <section className="container page"><ErrorMessage titleAs="h1" message={error} onRetry={reload} /></section>;
  }

  return (
    <section className="container page" aria-labelledby="cart-title">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <span aria-current="page">Корзина</span>
      </nav>
      <h1 className="page__title" id="cart-title">Корзина</h1>

      {removed && (
        <div className="undo" role="status">
          <span>«{removed.title}» удалён из корзины.</span>
          <button className="button button--ghost button--small" type="button"
            onClick={() => { restoreItem(removed.item, removed.index); setRemoved(null); }}>Отменить</button>
        </div>
      )}

      {lines.length === 0 ? (
        <EmptyState title="Корзина пуста" text="Добавьте товары из каталога — корзина сохранится даже после перезагрузки страницы." action={{ to: '/catalog', label: 'Перейти в каталог' }} />
      ) : (
        <div className="cart">
          <ul className="cart__list">
            {lines.map((line) => (
              <li key={line.product.id} className="cart-item">
                <img className="cart-item__image" src={imageUrl(line.product, 480)} alt="" width="96" height="64" />
                <div className="cart-item__info">
                  <Link className="cart-item__title" to={`/catalog/${line.product.id}`}>{line.product.title}</Link>
                  <p className="cart-item__price">{formatPrice(line.product.price)} за шт.</p>
                </div>
                <div className="stepper" role="group" aria-label={`Количество: ${line.product.title}`}>
                  <button type="button" onClick={() => setQty(line.product.id, line.qty - 1)} disabled={line.qty <= 1} aria-label="Уменьшить">−</button>
                  <output aria-live="polite">{line.qty}</output>
                  <button type="button" onClick={() => setQty(line.product.id, line.qty + 1)} disabled={line.qty >= MAX_QTY} aria-label="Увеличить">+</button>
                </div>
                <p className="cart-item__sum">{formatPrice(line.sum)}</p>
                <button className="icon-button" type="button" onClick={() => handleRemove(line)} aria-label={`Удалить ${line.product.title}`}>
                  <Icon name="trash" />
                </button>
              </li>
            ))}
          </ul>

          <aside className="summary" aria-labelledby="summary-title">
            <h2 className="summary__title" id="summary-title">Ваш заказ</h2>
            <dl className="summary__rows">
              <div><dt>{totals.count} {plural(totals.count, ['товар', 'товара', 'товаров'])}</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
              {totals.discount > 0 && <div className="summary__discount"><dt>Промокод {promo}</dt><dd>−{formatPrice(totals.discount)}</dd></div>}
              <div><dt>Доставка</dt><dd>{totals.delivery ? formatPrice(totals.delivery) : 'бесплатно'}</dd></div>
              <div className="summary__total"><dt>Итого</dt><dd>{formatPrice(totals.total)}</dd></div>
            </dl>

            <div className="progress" aria-hidden={totals.toFreeDelivery === 0}>
              <div className="progress__bar" style={{ width: `${Math.min(100, (totals.subtotal / FREE_DELIVERY_FROM) * 100)}%` }} />
            </div>
            <p className="summary__note">
              {totals.toFreeDelivery > 0 ? `До бесплатной доставки: ${formatPrice(totals.toFreeDelivery)}` : 'Доставка бесплатная 🎉'}
            </p>

            <form className="promo" onSubmit={handlePromo}>
              <label className="field__label" htmlFor="promo-code">Промокод</label>
              <div className="promo__row">
                <input id="promo-code" className="input" value={promoInput} placeholder="ESP10"
                  onChange={(event) => setPromoInput(event.target.value)} aria-describedby="promo-message" />
                <button className="button button--ghost" type="submit">Применить</button>
              </div>
              <p id="promo-message" className={`promo__message${promo ? ' promo__message--ok' : ''}`} role="status">
                {promoMessage || 'Попробуйте ESP10 или PINOUT500'}
              </p>
            </form>

            <Link className="button button--primary button--wide" to="/order?from=cart">Оформить заявку</Link>
            <button className="button button--ghost button--wide" type="button" onClick={() => { clearCart(); setRemoved(null); setPromoInput(''); setPromoMessage(''); }}>
              Очистить корзину
            </button>
          </aside>
        </div>
      )}
    </section>
  );
}
