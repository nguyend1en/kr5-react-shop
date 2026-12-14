import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import FormField, { FormMessage } from '../components/FormField.jsx';
import { Breadcrumbs } from '../components/StatusViews.jsx';
import SvgIcon from '../components/SvgIcon.jsx';
import { useForm } from '../hooks/useForm.js';
import { useProducts } from '../hooks/useProducts.js';
import { useShop } from '../hooks/useShop.js';
import { useAccount } from '../hooks/useAccount.js';
import { useToast } from '../hooks/useToast.js';
import { DELIVERY, PAYMENTS, calcTotals, getCartLines } from '../utils/cartUtils.js';
import { TODAY, plural, validateOrder } from '../utils/formValidation.js';
import { formatRub, publicUrl } from '../utils/productUtils.js';
import { readStorage, removeStorage, writeStorage } from '../utils/storage.js';

const DRAFT_KEY = 'pinout-spa-order-draft';
const EMPTY = { name: '', email: '', phone: '', date: '', product: '', delivery: '', payment: 'card', inn: '', comment: '', agreement: false };

// Оформление заказа: controlled-форма, проверка, черновик в localStorage, имитация отправки.
export default function OrderPage() {
  const [searchParams] = useSearchParams();
  const { products } = useProducts();
  const { cart, checkout, setDelivery, replaceCart, setPromo } = useShop();
  const { user, addOrder } = useAccount();
  const { notify } = useToast();

  // начальные значения: черновик + товар из ссылки /order?product=3 + способ доставки из корзины
  const form = useForm(() => {
    const draft = readStorage(DRAFT_KEY, {});
    const values = { ...EMPTY, ...draft, delivery: draft.delivery || checkout.delivery };
    if (!draft.name && user) Object.assign(values, { name: user.name, email: user.email || '', phone: user.phone || '' });
    if (searchParams.get('product')) values.product = searchParams.get('product');
    return values;
  }, validateOrder, 'order');
  const { values } = form;
  const [status, setStatus] = useState('idle'); // idle | sending | success
  const [result, setResult] = useState('');
  const [cartError, setCartError] = useState('');

  const lines = useMemo(() => getCartLines(cart, products), [cart, products]);
  const totals = calcTotals(lines, { ...checkout, delivery: values.delivery || checkout.delivery });

  // черновик сохраняется при каждом изменении (кроме согласия)
  useEffect(() => {
    const draft = { ...values };
    delete draft.agreement;
    writeStorage(DRAFT_KEY, draft);
  }, [values]);

  // способ получения в форме и в корзине — одно значение
  useEffect(() => {
    if (values.delivery && values.delivery !== checkout.delivery) setDelivery(values.delivery);
  }, [values.delivery, checkout.delivery, setDelivery]);

  function handleSubmit(event) {
    event.preventDefault();
    setResult('');
    if (!form.validateAll()) {
      notify('Проверьте поля, выделенные красной рамкой.', { type: 'error', title: 'Форма не отправлена' });
      return;
    }
    if (lines.length === 0 && !values.product) {
      setCartError('В корзине нет товаров — добавьте их в каталоге или выберите товар для консультации.');
      return;
    }
    setCartError('');
    setStatus('sending');
    setTimeout(() => {
      const id = 10000 + Math.floor(Math.random() * 90000);
      const payment = PAYMENTS[values.payment];
      if (lines.length > 0) {
        const saved = addOrder({
          id,
          date: new Date().toLocaleDateString('ru-RU'),
          items: lines.map((line) => `${line.product.title} × ${line.qty}`).join(', '),
          total: totals.total,
          payment,
          status: 'Принят',
        });
        setResult(`Заявка подготовлена: заказ № ${id} на ${formatRub(totals.total)}. Оплата: ${payment}. Менеджер подтвердит отправку по e-mail.`);
        notify(`Заказ № ${id} на ${formatRub(totals.total)} принят. Оплата: ${payment}.`, { title: 'Заказ оформлен', duration: 7000 });
        if (!saved) notify('Войдите в личный кабинет, чтобы заказы сохранялись в истории.', { type: 'info', title: 'Совет' });
        replaceCart([]);
        setPromo('');
      } else {
        setResult(`Заявка № ${id} на консультацию подготовлена. Менеджер ответит на ${values.email} в течение рабочего дня.`);
        notify(`Заявка № ${id} отправлена.`, { title: 'Заявка принята' });
      }
      removeStorage(DRAFT_KEY);
      form.reset({ ...EMPTY, delivery: checkout.delivery });
      setStatus('success');
    }, 800);
  }

  const count = form.submitted ? form.errorCount : 0;
  const selectedProduct = products.find((item) => String(item.id) === values.product);

  return (
    <>
      <Breadcrumbs items={[{ to: '/', label: 'Главная' }, { to: '/cart', label: 'Корзина' }, { label: 'Оформление' }]} />
      <h1 className="page-title">Оформление заказа</h1>

      <div className="order-layout">
        <section className="section" aria-labelledby="order-form-title">
          <h2 className="section__title" id="order-form-title">Ваши данные</h2>
          <p className="order-form__note">Поля, отмеченные звёздочкой <span className="order-form__required" aria-hidden="true">*</span>, обязательны для заполнения. Черновик сохраняется автоматически.</p>
          <form className="order-form" noValidate onSubmit={handleSubmit} aria-busy={status === 'sending' || undefined}>
            <FormField id="order-name" label="Имя" required error={form.errors.name}>
              <input className="order-form__input" type="text" placeholder="Введите ваше имя" autoComplete="given-name" {...form.field('name')} />
            </FormField>
            <FormField id="order-email" label="E-mail" required error={form.errors.email}>
              <input className="order-form__input" type="email" placeholder="example@mail.ru" autoComplete="email" {...form.field('email')} />
            </FormField>
            <FormField id="order-phone" label="Телефон" required error={form.errors.phone} hint="Можно вводить цифрами: формат +7 (925) 108-03-80 подставится сам">
              <input className="order-form__input" type="tel" inputMode="tel" placeholder="+7 (925) 108-03-80" autoComplete="tel" {...form.field('phone')} />
            </FormField>
            <FormField id="order-date" label="Желаемая дата получения" error={form.errors.date}>
              <input className="order-form__input" type="date" min={TODAY} {...form.field('date')} />
            </FormField>
            <FormField id="order-product" label="Товар для консультации" error={form.errors.product}>
              <select className="order-form__select" {...form.field('product')}>
                <option value="">Не нужна</option>
                {products.map((product) => (
                  <option key={product.id} value={String(product.id)}>{product.title}</option>
                ))}
              </select>
            </FormField>
            <FormField id="order-delivery" label="Способ получения" required error={form.errors.delivery}>
              <select className="order-form__select" {...form.field('delivery')}>
                <option value="">Выберите способ</option>
                {Object.entries(DELIVERY).map(([value, option]) => <option key={value} value={value}>{option.label}</option>)}
              </select>
            </FormField>

            <fieldset className="order-form__field order-form__field--wide pay" aria-describedby={form.errors.payment ? 'order-payment-error' : undefined}>
              <legend className="order-form__label">Способ оплаты <span className="order-form__required" aria-hidden="true">*</span></legend>
              <div className="pay__options">
                {[
                  ['card', 'Банковская карта онлайн', 'Ссылка на защищённую оплату придёт на e-mail'],
                  ['sbp', 'СБП', 'Оплата по QR-коду в приложении любого банка · комиссия 0%'],
                  ['cash', 'При получении', 'Картой или наличными курьеру и в пункте выдачи'],
                  ['invoice', 'По счёту для организаций', 'Счёт на юрлицо или ИП, понадобится ИНН'],
                ].map(([value, name, desc]) => (
                  <label className="pay__option" key={value}>
                    <input className="pay__radio" type="radio" name="payment" value={value} checked={values.payment === value}
                      onChange={form.handleChange} onBlur={form.handleBlur} id={value === 'card' ? 'order-payment' : undefined} />
                    <span className="pay__name">{name}</span>
                    <span className="pay__desc">{desc}</span>
                    {value === 'card' && (
                      <span className="pay__chips">
                        {['mir', 'visa', 'mastercard', 'unionpay'].map((logo) => (
                          <img key={logo} className="pay__logo" src={publicUrl(`images/pay/${logo}.svg`)} alt={{ mir: 'Мир', visa: 'Visa', mastercard: 'Mastercard', unionpay: 'UnionPay' }[logo]} width="38" height="24" />
                        ))}
                      </span>
                    )}
                    {value === 'sbp'
                      ? <span className="pay__icon pay__icon--brand"><img src={publicUrl('images/pay/sbp.svg')} alt="" width="26" height="26" /></span>
                      : <span className="pay__icon" aria-hidden="true"><svg><use href={`#icon-pay-${value}`} /></svg></span>}
                  </label>
                ))}
              </div>
              {form.errors.payment && <p className="order-form__error" id="order-payment-error">{form.errors.payment}</p>}
            </fieldset>

            {values.payment === 'invoice' && (
              <FormField id="order-inn" label="ИНН организации" required wide error={form.errors.inn} hint="10 цифр для юрлица или 12 для ИП">
                <input className="order-form__input" type="text" inputMode="numeric" {...form.field('inn')} />
              </FormField>
            )}
            <FormField id="order-comment" label="Комментарий" wide error={form.errors.comment} hint={`${values.comment.length} / 500 символов`}>
              <textarea className="order-form__textarea" rows="4" placeholder="Например: распаять гребёнки, нужен чек для университета" {...form.field('comment')} />
            </FormField>
            <FormField id="order-agreement" label="Я согласен на обработку персональных данных" required checkbox error={form.errors.agreement}>
              <input className="order-form__checkbox" {...form.checkbox('agreement')} />
            </FormField>

            <FormMessage type="error">
              {(count > 0 && `Форма не отправлена: ${count} ${plural(count, ['ошибка', 'ошибки', 'ошибок'])}. Исправьте поля, отмеченные красным.`) || cartError}
            </FormMessage>
            <FormMessage type="success">{status === 'success' && result}</FormMessage>

            <div className="order-form__actions">
              <button className={`button button--primary${status === 'sending' ? ' is-loading' : ''}`} type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Отправляем…' : 'Подтвердить заказ'}
              </button>
              <button className="button button--secondary" type="button" onClick={() => { form.reset({ ...EMPTY, delivery: checkout.delivery }); removeStorage(DRAFT_KEY); setResult(''); setCartError(''); }}>
                Очистить форму
              </button>
            </div>
          </form>
        </section>

        <aside className="aside-info order-layout__aside" aria-labelledby="order-summary-title">
          <section className="order-summary">
            <h2 className="aside-info__title" id="order-summary-title">Ваш заказ</h2>
            {lines.length > 0 ? (
              <ul className="order-summary__list">
                {lines.map((line) => (
                  <li className="order-summary__item" key={line.product.id}>
                    <span className="order-summary__name">{line.product.title} × {line.qty}</span>
                    <span className="order-summary__sum">{formatRub(line.product.price * line.qty)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="order-summary__empty">
                {selectedProduct ? `Консультация по товару «${selectedProduct.title}».` : 'Корзина пуста.'} <Link to="/catalog">Перейти в каталог</Link>
              </p>
            )}
            <dl className="cart-summary__list">
              <div className="cart-summary__row"><dt>Товары ({totals.qty})</dt><dd>{formatRub(totals.subtotal)}</dd></div>
              {totals.promo && <div className="cart-summary__row cart-summary__row--discount"><dt>Промокод {totals.promo.label}</dt><dd>−{formatRub(totals.promoDiscount)}</dd></div>}
              <div className="cart-summary__row"><dt>Доставка</dt><dd>{totals.deliveryCost ? formatRub(totals.deliveryCost) : 'Бесплатно'}</dd></div>
              <div className="cart-summary__row"><dt>Оплата</dt><dd>{PAYMENTS[values.payment]}</dd></div>
              <div className="cart-summary__row cart-summary__row--total"><dt>Итого</dt><dd>{formatRub(totals.total)}</dd></div>
            </dl>
            <Link className="cart-summary__back" to="/cart">Изменить корзину</Link>
          </section>
          <h3 className="order-summary__next">Что будет дальше</h3>
          <ol className="order-steps">
            <li className="order-steps__item">Склад проверит наличие и соберёт заказ.</li>
            <li className="order-steps__item">Менеджер подтвердит отправку по e-mail.</li>
            <li className="order-steps__item">Посылка уйдёт сегодня, если заказ до 16:00.</li>
          </ol>
          <p className="order-summary__secure"><SvgIcon id="icon-shield" size={18} /> Данные передаются по защищённому соединению</p>
        </aside>
      </div>
    </>
  );
}
