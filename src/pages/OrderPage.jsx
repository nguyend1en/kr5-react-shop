import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import FormField from '../components/FormField.jsx';
import { fieldA11y } from '../utils/a11y.js';
import { useProducts } from '../hooks/useProducts.js';
import { useShop } from '../hooks/useShop.js';
import { calcCart, getCartLines } from '../utils/cartUtils.js';
import {
  COMMENT_MAX, EMPTY_ORDER, formatPhone, validateField, validateOrder,
} from '../utils/formValidation.js';
import { formatPrice } from '../utils/productUtils.js';
import { readStorage, removeStorage, writeStorage } from '../utils/storage.js';

const DRAFT_KEY = 'pinout-spa-order-draft';
const FIELD_ORDER = ['name', 'email', 'phone', 'topic', 'comment', 'agree'];

// Форма заявки. Все поля controlled: значения хранятся в state `values`.
export default function OrderPage() {
  const [searchParams] = useSearchParams();
  const { products } = useProducts();
  const { cart, cartCount, promo, clearCart } = useShop();

  // товар из ссылки «Оставить заявку» (/order?product=3) или корзина (/order?from=cart)
  const initialTopic = searchParams.get('product') || (searchParams.get('from') === 'cart' ? 'cart' : '');
  const [values, setValues] = useState(() => {
    const draft = readStorage(DRAFT_KEY, null);
    const base = draft ? { ...EMPTY_ORDER, ...draft } : EMPTY_ORDER;
    return initialTopic ? { ...base, topic: initialTopic } : base;
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | success
  const [result, setResult] = useState(null);

  const cartInfo = useMemo(() => calcCart(getCartLines(cart, products), promo), [cart, products, promo]);

  // черновик сохраняется при каждом изменении (кроме согласия)
  useEffect(() => {
    if (status === 'success') return;
    const draft = { ...values };
    delete draft.agree;
    const isEmpty = Object.values(draft).every((value) => !value);
    if (isEmpty) removeStorage(DRAFT_KEY);
    else writeStorage(DRAFT_KEY, draft);
  }, [values, status]);

  function handleChange(event) {
    const { name, type, checked } = event.target;
    let { value } = event.target;
    if (name === 'phone') value = formatPhone(value);
    const next = { ...values, [name]: type === 'checkbox' ? checked : value };
    setValues(next);
    // поле, которое уже проверялось, перепроверяется сразу — ошибка исчезает после исправления
    if (touched[name]) setErrors((prev) => ({ ...prev, [name]: validateField(name, next) }));
  }

  function handleBlur(event) {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, values) }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const found = validateOrder(values);
    setErrors(found);
    setTouched(Object.fromEntries(FIELD_ORDER.map((name) => [name, true])));
    const firstInvalid = FIELD_ORDER.find((name) => found[name]);
    if (firstInvalid) {
      document.getElementById(`order-${firstInvalid}`)?.focus();
      return;
    }
    if (values.topic === 'cart' && cartCount === 0) {
      setErrors({ topic: 'Корзина пуста — выберите товар или другую тему' });
      document.getElementById('order-topic')?.focus();
      return;
    }

    // имитация отправки на сервер
    setStatus('sending');
    setTimeout(() => {
      const topicTitle = getTopicTitle(values.topic);
      setResult({ id: 10000 + Math.floor(Math.random() * 90000), name: values.name.trim(), email: values.email.trim(), topicTitle });
      if (values.topic === 'cart') clearCart();
      removeStorage(DRAFT_KEY);
      setValues(EMPTY_ORDER);
      setTouched({});
      setErrors({});
      setStatus('success');
    }, 900);
  }

  function getTopicTitle(topic) {
    if (topic === 'cart') return `Заказ из корзины: ${cartCount} шт. на ${formatPrice(cartInfo.total)}`;
    if (topic === 'consult') return 'Консультация по подбору';
    const product = products.find((item) => String(item.id) === topic);
    return product ? product.title : topic;
  }

  function resetForm() {
    setValues(EMPTY_ORDER);
    setErrors({});
    setTouched({});
    removeStorage(DRAFT_KEY);
  }

  const errorCount = Object.values(errors).filter(Boolean).length;
  const showSummary = errorCount > 0 && Object.keys(touched).length === FIELD_ORDER.length;

  if (status === 'success' && result) {
    return (
      <section className="container page narrow">
        <div className="state state--success" role="status">
          <p className="state__icon" aria-hidden="true">✓</p>
          <h1 className="state__title">Заявка № {result.id} подготовлена</h1>
          <p className="state__text">{result.name}, спасибо! Тема: {result.topicTitle}. Ответ придёт на {result.email} в течение рабочего дня.</p>
          <div className="not-found__actions">
            <Link className="button button--primary" to="/catalog">Вернуться в каталог</Link>
            <button className="button button--ghost" type="button" onClick={() => { setStatus('idle'); setResult(null); }}>Новая заявка</button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="container page narrow" aria-labelledby="order-title">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <span aria-current="page">Заявка</span>
      </nav>
      <h1 className="page__title" id="order-title">Заявка на заказ</h1>
      <p className="page__lead">Менеджер подтвердит наличие и стоимость доставки. Поля со звёздочкой обязательны. Черновик сохраняется автоматически.</p>

      <form className="form" noValidate onSubmit={handleSubmit}>
        {showSummary && (
          <div className="form__summary" role="alert">
            Заявка не отправлена: {errorCount} {errorCount === 1 ? 'ошибка' : errorCount < 5 ? 'ошибки' : 'ошибок'}. Исправьте отмеченные поля.
          </div>
        )}

        <div className="form__grid">
          <FormField id="order-name" label="Имя" required error={touched.name && errors.name}>
            <input id="order-name" className="input" name="name" type="text" autoComplete="name"
              value={values.name} onChange={handleChange} onBlur={handleBlur}
              {...fieldA11y('order-name', touched.name && errors.name)} />
          </FormField>

          <FormField id="order-email" label="E-mail" required error={touched.email && errors.email}>
            <input id="order-email" className="input" name="email" type="email" autoComplete="email"
              value={values.email} onChange={handleChange} onBlur={handleBlur}
              {...fieldA11y('order-email', touched.email && errors.email)} />
          </FormField>

          <FormField id="order-phone" label="Телефон" required error={touched.phone && errors.phone} hint="Можно вводить цифрами — формат подставится сам">
            <input id="order-phone" className="input" name="phone" type="tel" autoComplete="tel" inputMode="tel"
              placeholder="+7 (900) 000-00-00" value={values.phone} onChange={handleChange} onBlur={handleBlur}
              {...fieldA11y('order-phone', touched.phone && errors.phone, 'hint')} />
          </FormField>

          <FormField id="order-topic" label="Товар или тема заявки" required error={touched.topic && errors.topic}>
            <select id="order-topic" className="input" name="topic" value={values.topic} onChange={handleChange} onBlur={handleBlur}
              {...fieldA11y('order-topic', touched.topic && errors.topic)}>
              <option value="">— выберите —</option>
              {cartCount > 0 && (
                <option value="cart">
                  Заказ из корзины ({cartCount} шт.{cartInfo.count > 0 ? `, ${formatPrice(cartInfo.total)}` : ''})
                </option>
              )}
              <option value="consult">Консультация по подбору</option>
              <optgroup label="Товар">
                {products.map((product) => (
                  <option key={product.id} value={String(product.id)} disabled={!product.isAvailable}>
                    {product.title}{product.isAvailable ? '' : ' — нет в наличии'}
                  </option>
                ))}
              </optgroup>
            </select>
          </FormField>
        </div>

        <FormField id="order-comment" label="Комментарий" error={touched.comment && errors.comment}
          hint={`${values.comment.length} / ${COMMENT_MAX} символов`}>
          <textarea id="order-comment" className="input textarea" name="comment" rows="4"
            placeholder="Например: нужен ESP32 с распаянными штырьками"
            value={values.comment} onChange={handleChange} onBlur={handleBlur}
            {...fieldA11y('order-comment', touched.comment && errors.comment, 'hint')} />
        </FormField>

        <FormField id="order-agree" error={touched.agree && errors.agree}>
          <label className="checkbox">
            <input id="order-agree" type="checkbox" name="agree" checked={values.agree} onChange={handleChange} onBlur={handleBlur}
              {...fieldA11y('order-agree', touched.agree && errors.agree)} />
            <span>Согласен на обработку персональных данных <span className="field__required" aria-hidden="true">*</span></span>
          </label>
        </FormField>

        <div className="form__actions">
          <button className="button button--primary" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Отправляем…' : 'Отправить заявку'}
          </button>
          <button className="button button--ghost" type="button" onClick={resetForm} disabled={status === 'sending'}>Очистить</button>
        </div>
      </form>
    </section>
  );
}
