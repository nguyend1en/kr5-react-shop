import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts.js';
import { useShop } from '../hooks/useShop.js';
import { useToast } from '../hooks/useToast.js';
import { Breadcrumbs, ErrorMessage } from '../components/StatusViews.jsx';
import {
  DELIVERY, FREE_DELIVERY_FROM, MAX_QTY, PROMOS, calcTotals, getCartLines,
} from '../utils/cartUtils.js';
import { formatRub, getCategoryTitle, imageUrl, plural } from '../utils/productUtils.js';

// Строка корзины: фото, название, цена, степпер количества, сумма, «Удалить».
function CartItem({ line, onQty, onRemove }) {
  const { product, qty } = line;
  return (
    <li className="cart-item">
      <picture>
        <source type="image/webp" srcSet={`${imageUrl(product, 480, 'webp')} 480w`} />
        <img className="cart-item__image" src={imageUrl(product, 480)} alt={product.title} width="480" height="320" loading="lazy" />
      </picture>
      <div className="cart-item__info">
        <p className="cart-item__category">{getCategoryTitle(product.category)}</p>
        <h3 className="cart-item__title"><Link className="cart-item__link" to={`/catalog/${product.id}`}>{product.title}</Link></h3>
        <p className="cart-item__price">
          {formatRub(product.price)}
          {product.oldPrice > 0 && <> <s className="cart-item__old-price">{formatRub(product.oldPrice)}</s></>}
        </p>
      </div>
      <div className="cart-item__controls">
        <label className="visually-hidden" htmlFor={`qty-${product.id}`}>Количество «{product.title}»</label>
        <div className="stepper">
          <button className="stepper__button" type="button" disabled={qty <= 1} aria-label={`Уменьшить количество «${product.title}»`}
            onClick={() => onQty(product, qty - 1)}>−</button>
          <input className="cart-item__qty stepper__input" id={`qty-${product.id}`} type="number" min="1" max={MAX_QTY} inputMode="numeric"
            value={qty} onChange={(event) => onQty(product, parseInt(event.target.value, 10))} />
          <button className="stepper__button" type="button" disabled={qty >= MAX_QTY} aria-label={`Увеличить количество «${product.title}»`}
            onClick={() => onQty(product, qty + 1)}>+</button>
        </div>
        <p className="cart-item__sum">{formatRub(product.price * qty)}</p>
        <button className="cart-item__remove" type="button" aria-label={`Удалить «${product.title}» из корзины`} onClick={() => onRemove(product)}>Удалить</button>
      </div>
    </li>
  );
}

export default function CartPage() {
  const { products, loading, error, reload } = useProducts();
  const { cart, setQty, removeFromCart, replaceCart, checkout, setDelivery, setPromo } = useShop();
  const { notify } = useToast();
  const [promoInput, setPromoInput] = useState(checkout.promo);
  const [promoInvalid, setPromoInvalid] = useState(false);
  const titleRef = useRef(null);

  const lines = useMemo(() => getCartLines(cart, products), [cart, products]);
  const totals = calcTotals(lines, checkout);

  function handleQty(product, value) {
    if (value > MAX_QTY) notify(`«${product.title}»: в одном заказе не больше ${MAX_QTY} штук.`, { type: 'warning', title: 'Лимит количества', key: 'limit' });
    setQty(product.id, value);
  }

  // удаление — с возможностью отменить
  function handleRemove(product) {
    const before = cart;
    removeFromCart(product.id);
    titleRef.current.focus();
    notify(`«${product.title}» удалён из корзины.`, {
      type: 'info',
      title: 'Корзина',
      action: { label: 'Отменить', onClick: () => replaceCart(before) },
    });
  }

  function handleClear() {
    const before = cart;
    replaceCart([]);
    titleRef.current.focus();
    notify('Корзина очищена.', { type: 'warning', title: 'Корзина', action: { label: 'Вернуть товары', onClick: () => replaceCart(before) } });
  }

  function handlePromo(event) {
    event.preventDefault();
    const code = promoInput.trim().toUpperCase();
    const promo = PROMOS[code];
    if (!code) {
      notify('Введите промокод.', { type: 'warning', title: 'Промокод', key: 'promo' });
      return;
    }
    if (!promo) {
      setPromoInvalid(true);
      notify(`Промокод «${code}» не найден.`, { type: 'error', title: 'Промокод', key: 'promo' });
      return;
    }
    setPromoInvalid(false);
    setPromo(code);
    setPromoInput(code);
    if (totals.subtotal < promo.minTotal) {
      notify(`Промокод ${code} сохранён и сработает при заказе от ${formatRub(promo.minTotal)}.`, { type: 'warning', title: 'Промокод', key: 'promo' });
    } else {
      notify(`Промокод ${promo.label} применён.`, { title: 'Промокод', key: 'promo' });
    }
  }

  function removePromo() {
    setPromo('');
    setPromoInput('');
    notify('Промокод убран.', { type: 'info', title: 'Промокод', key: 'promo' });
  }

  let freeText = 'Доставка бесплатная';
  if (totals.qty === 0) freeText = `Бесплатная доставка от ${formatRub(FREE_DELIVERY_FROM)}`;
  else if (totals.freeLeft > 0) freeText = `До бесплатной доставки: ${formatRub(totals.freeLeft)}`;
  const empty = !loading && lines.length === 0;

  return (
    <>
      <Breadcrumbs items={[{ to: '/', label: 'Главная' }, { label: 'Корзина' }]} />
      <h1 className="page-title">Корзина</h1>

      {error ? <ErrorMessage message={error} onRetry={reload} /> : (
        <div className="cart-layout">
          <section className="cart" aria-labelledby="cart-title">
            <div className="catalog__toolbar">
              <h2 className="catalog__title" id="cart-title" tabIndex={-1} ref={titleRef}>Товары в корзине</h2>
              <p className="catalog__count">{loading ? 'Загрузка…' : `${totals.qty} ${plural(totals.qty, ['товар', 'товара', 'товаров'])}`}</p>
              {lines.length > 0 && <button className="cart__clear" type="button" onClick={handleClear}>Очистить корзину</button>}
            </div>
            <ul className="cart__list">
              {lines.map((line) => <CartItem key={line.product.id} line={line} onQty={handleQty} onRemove={handleRemove} />)}
            </ul>
            {empty && (
              <div className="cart__empty">
                <p className="cart__empty-title">Корзина пуста</p>
                <p className="cart__empty-text">Добавьте товары кнопкой «В корзину» в каталоге или на странице товара.</p>
                <Link className="button button--primary" to="/catalog">Перейти в каталог</Link>
              </div>
            )}
          </section>

          <aside className="cart-summary" aria-labelledby="summary-title">
            <h2 className="cart-summary__title" id="summary-title">Ваш заказ</h2>
            <fieldset className="delivery">
              <legend className="delivery__legend">Способ получения</legend>
              {Object.entries(DELIVERY).map(([value, option]) => (
                <label className="delivery__option" key={value}>
                  <input className="delivery__radio" type="radio" name="delivery" value={value}
                    checked={checkout.delivery === value} onChange={() => setDelivery(value)} />
                  <span className="delivery__name">{option.label}</span>
                  <span className="delivery__price">{option.note}</span>
                </label>
              ))}
            </fieldset>
            <div className="free-delivery">
              <p className="free-delivery__text">{freeText}</p>
              <div className="free-delivery__track" aria-hidden="true">
                <span className="free-delivery__bar" style={{ transform: `scaleX(${Math.min(totals.subtotal / FREE_DELIVERY_FROM, 1)})` }} />
              </div>
            </div>
            <dl className="cart-summary__list">
              <div className="cart-summary__row"><dt>Товары ({totals.qty})</dt><dd>{formatRub(totals.full)}</dd></div>
              <div className="cart-summary__row cart-summary__row--discount"><dt>Скидка на товары</dt><dd>{totals.productDiscount > 0 ? `−${formatRub(totals.productDiscount)}` : formatRub(0)}</dd></div>
              {totals.promo && (
                <div className="cart-summary__row cart-summary__row--discount"><dt>Промокод {totals.promo.label}</dt><dd>−{formatRub(totals.promoDiscount)}</dd></div>
              )}
              <div className="cart-summary__row"><dt>Доставка</dt><dd>{totals.deliveryCost ? formatRub(totals.deliveryCost) : 'Бесплатно'}</dd></div>
              <div className="cart-summary__row cart-summary__row--total"><dt>Итого</dt><dd>{formatRub(totals.total)}</dd></div>
            </dl>
            <form className="promo" onSubmit={handlePromo}>
              <label className="promo__label" htmlFor="promo-code">Промокод</label>
              <div className="promo__group">
                <input className="promo__input" id="promo-code" type="text" placeholder="Например, ESP10" autoComplete="off" spellCheck="false"
                  aria-describedby="promo-note" aria-invalid={promoInvalid || undefined}
                  value={promoInput} onChange={(event) => setPromoInput(event.target.value)} />
                <button className="button button--secondary promo__button" type="submit">Применить</button>
              </div>
              <p className="promo__note" id="promo-note">Учебные промокоды: ESP10 — скидка 10%, PINOUT500 — минус 500 ₽ при заказе от 3 000 ₽.</p>
              {checkout.promo && <button className="promo__remove" type="button" onClick={removePromo}>Убрать промокод</button>}
            </form>
            <Link
              className={`button button--primary cart-summary__checkout${lines.length === 0 ? ' button--disabled' : ''}`}
              to="/order"
              aria-disabled={lines.length === 0 || undefined}
              onClick={(event) => {
                if (lines.length > 0) return;
                event.preventDefault();
                notify('Корзина пуста — сначала добавьте товары.', { type: 'warning', title: 'Оформление' });
              }}
            >
              Оформить заказ
            </Link>
            <Link className="cart-summary__back" to="/catalog">Продолжить покупки</Link>
          </aside>
        </div>
      )}
    </>
  );
}
