import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import FormField from '../components/FormField.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import SvgIcon from '../components/SvgIcon.jsx';
import { Breadcrumbs } from '../components/StatusViews.jsx';
import { useForm } from '../hooks/useForm.js';
import { useAccount } from '../hooks/useAccount.js';
import { useShop } from '../hooks/useShop.js';
import { useProducts } from '../hooks/useProducts.js';
import { useToast } from '../hooks/useToast.js';
import { validateLogin, validateRegister } from '../utils/formValidation.js';
import { formatRub, getCategoryTitle, imageUrl } from '../utils/productUtils.js';

const STATUS_CLASS = { 'Доставлен': 'done', 'В пути': 'way', 'Принят': 'new' };

function LoginForm() {
  const form = useForm({ login: '', password: '', remember: false }, validateLogin, 'login');
  const { login } = useAccount();
  const { notify } = useToast();
  const [failed, setFailed] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.validateAll()) return;
    if (await login(form.values.login, form.values.password)) {
      notify('Вы вошли в личный кабинет.');
      return;
    }
    setFailed(true);
    form.setValues((prev) => ({ ...prev, password: '' }));
    document.getElementById('login-password')?.focus();
    notify('Неверный логин или пароль.', { type: 'error', title: 'Вход не выполнен' });
  }

  return (
    <section className="account-card" aria-labelledby="login-title">
      <h2 className="account-card__title" id="login-title">Вход</h2>
      <p className="account-card__text">Войдите, чтобы видеть историю заказов, бонусы и быстрее оформлять покупки. Демо-аккаунт: <strong>admin</strong> / <strong>admin123</strong>.</p>
      <form className="order-form" noValidate onSubmit={handleSubmit}>
        <FormField id="login-login" label="Логин" required wide error={form.errors.login}>
          <input className="order-form__input" type="text" placeholder="Например, maker_dien" autoComplete="username" autoCapitalize="none" spellCheck="false" {...form.field('login')} />
        </FormField>
        <FormField id="login-password" label="Пароль" required wide error={form.errors.password}>
          <PasswordInput autoComplete="current-password" {...form.field('password')} />
        </FormField>
        <FormField id="login-remember" label="Запомнить меня" checkbox>
          <input className="order-form__checkbox" {...form.checkbox('remember')} />
        </FormField>
        <div className="order-form__actions">
          <button className="button button--primary" type="submit">Войти</button>
          <Link className="account-card__link" to="/contacts#feedback-title">Забыли пароль?</Link>
        </div>
        {failed && <p className="account-card__error" role="alert">Неверный логин или пароль. Попробуйте ещё раз.</p>}
      </form>
    </section>
  );
}

function RegisterForm() {
  const form = useForm({ name: '', login: '', password: '', password2: '', phone: '', email: '', agreement: false }, validateRegister, 'reg');
  const { register } = useAccount();
  const { notify } = useToast();
  const [taken, setTaken] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.validateAll()) return;
    const error = await register(form.values);
    if (error) {
      setTaken(error);
      document.getElementById('reg-login')?.focus();
      notify(`${error}.`, { type: 'warning', title: 'Регистрация' });
      return;
    }
    notify('Аккаунт создан, вы вошли в личный кабинет.');
  }

  return (
    <section className="account-card account-card--accent" aria-labelledby="register-title">
      <h2 className="account-card__title" id="register-title">Регистрация</h2>
      <p className="account-card__text">Новый покупатель? Достаточно имени, логина и пароля. Поля со звёздочкой <span className="order-form__required" aria-hidden="true">*</span> обязательны.</p>
      <form className="order-form" noValidate onSubmit={handleSubmit}>
        <FormField id="reg-name" label="Имя" required error={form.errors.name}>
          <input className="order-form__input" type="text" autoComplete="given-name" {...form.field('name')} />
        </FormField>
        <FormField id="reg-login" label="Логин" required error={form.errors.login} hint="3–20 символов: латинские буквы, цифры, точка, дефис, подчёркивание">
          <input className="order-form__input" type="text" autoComplete="username" autoCapitalize="none" spellCheck="false" {...form.field('login')} />
        </FormField>
        <FormField id="reg-password" label="Пароль" required wide error={form.errors.password} hint="Не меньше 6 символов">
          <PasswordInput autoComplete="new-password" {...form.field('password')} />
        </FormField>
        <FormField id="reg-password2" label="Повторите пароль" required wide error={form.errors.password2}>
          <PasswordInput autoComplete="new-password" {...form.field('password2')} />
        </FormField>
        <FormField id="reg-phone" label="Телефон" error={form.errors.phone} hint="Необязательно. Формат: +7 (925) 108-03-80">
          <input className="order-form__input" type="tel" inputMode="tel" placeholder="+7 (925) 108-03-80" autoComplete="tel" {...form.field('phone')} />
        </FormField>
        <FormField id="reg-email" label="E-mail" error={form.errors.email} hint="Необязательно — для чеков и статуса заказа">
          <input className="order-form__input" type="email" placeholder="example@mail.ru" autoComplete="email" {...form.field('email')} />
        </FormField>
        <FormField id="reg-agreement" label="Я согласен на обработку персональных данных" required checkbox error={form.errors.agreement}>
          <input className="order-form__checkbox" {...form.checkbox('agreement')} />
        </FormField>
        <div className="order-form__actions">
          <button className="button button--primary" type="submit">Зарегистрироваться</button>
        </div>
        {taken && <p className="account-card__error" role="alert">Этот логин уже занят. Придумайте другой или войдите в аккаунт.</p>}
      </form>
    </section>
  );
}

function Profile({ user }) {
  const { logout } = useAccount();
  const { notify } = useToast();
  const titleRef = useRef(null);
  const spent = user.orders.reduce((total, order) => total + order.total, 0);

  return (
    <section className="profile" id="account-profile" aria-labelledby="profile-title">
      <div className="profile__head">
        <span className="profile__avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
        <div className="profile__who">
          <h2 className="profile__title" id="profile-title" tabIndex={-1} ref={titleRef}>Здравствуйте, {user.name}!</h2>
          <p className="profile__meta">{[`@${user.login}`, user.email, user.phone].filter(Boolean).join(' · ')}</p>
        </div>
        <button className="button button--secondary profile__logout" type="button" onClick={() => { logout(); notify('Вы вышли из личного кабинета.', { type: 'info', title: 'Выход' }); }}>Выйти</button>
      </div>
      <dl className="profile__stats">
        <div className="profile__stat"><dt>Заказов</dt><dd>{user.orders.length}</dd></div>
        <div className="profile__stat"><dt>Сумма покупок</dt><dd>{formatRub(spent)}</dd></div>
        <div className="profile__stat"><dt>Бонусы (5%)</dt><dd>{Math.round(spent * 0.05).toLocaleString('ru-RU')}</dd></div>
      </dl>
      <h3 className="profile__subtitle">История заказов</h3>
      {user.orders.length > 0 ? (
        <>
          <p className="table-hint" aria-hidden="true">Таблицу можно прокрутить вправо →</p>
          <div className="table-wrap" role="region" aria-labelledby="orders-caption" tabIndex={0}>
            <table className="data-table orders-table">
              <caption className="data-table__caption" id="orders-caption">Ваши заказы — новые сверху</caption>
              <thead>
                <tr className="data-table__row">
                  {['№', 'Дата', 'Товары', 'Сумма', 'Оплата', 'Статус'].map((head) => <th className="data-table__head-cell" scope="col" key={head}>{head}</th>)}
                </tr>
              </thead>
              <tbody>
                {user.orders.map((order) => (
                  <tr className="data-table__row" key={order.id}>
                    <th className="data-table__row-head" scope="row">№ {order.id}</th>
                    <td className="data-table__cell">{order.date}</td>
                    <td className="data-table__cell">{order.items}</td>
                    <td className="data-table__cell">{formatRub(order.total)}</td>
                    <td className="data-table__cell">{order.payment || '—'}</td>
                    <td className="data-table__cell"><span className={`order-status order-status--${STATUS_CLASS[order.status] || 'new'}`}>{order.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="profile__empty">Заказов пока нет. <Link to="/catalog">Перейти в каталог</Link></p>
      )}
    </section>
  );
}

function Favorites() {
  const { favorites, toggleFavorite } = useShop();
  const { products } = useProducts();
  const { notify } = useToast();
  const items = favorites.map((id) => products.find((product) => product.id === id)).filter(Boolean);

  return (
    <section className="section favorites" id="favorites" aria-labelledby="favorites-title">
      <div className="section__head">
        <div>
          <p className="section__eyebrow">{'// избранное'}</p>
          <h2 className="section__title" id="favorites-title">Избранные товары</h2>
        </div>
        <Link className="section__more" to="/catalog?favorites">Показать в каталоге</Link>
      </div>
      <ul className="favorites__list">
        {items.map((product) => (
          <li className="favorite-item" key={product.id}>
            <img className="favorite-item__image" src={imageUrl(product, 480)} alt={product.title} width="88" height="59" loading="lazy" />
            <div>
              <p className="favorite-item__category">{getCategoryTitle(product.category)}</p>
              <h3 className="favorite-item__title"><Link className="favorite-item__link" to={`/catalog/${product.id}`}>{product.title}</Link></h3>
              <p className="favorite-item__price">{formatRub(product.price)}</p>
            </div>
            <button className="favorite-item__remove" type="button" onClick={() => {
              toggleFavorite(product.id);
              notify(`«${product.title}» удалён из избранного.`, { type: 'info', title: 'Избранное', key: 'favorites' });
            }}>Убрать из избранного</button>
          </li>
        ))}
      </ul>
      {items.length === 0 && <p className="favorites__empty">Здесь появятся товары, отмеченные сердечком в каталоге.</p>}
    </section>
  );
}

export default function AccountPage() {
  const { user } = useAccount();
  return (
    <>
      <Breadcrumbs items={[{ to: '/', label: 'Главная' }, { label: 'Личный кабинет' }]} />
      <h1 className="page-title">Личный кабинет</h1>
      {user ? <Profile user={user} /> : (
        <div className="account-layout">
          <LoginForm />
          <RegisterForm />
        </div>
      )}
      <Favorites />
      <Perks />
    </>
  );
}

// «Что есть в личном кабинете» — статичный блок из КР №4
function Perks() {
  return (
      <section className="section" aria-labelledby="perks-title">
        <h2 className="section__title" id="perks-title">Что есть в личном кабинете</h2>
        <ul className="advantages">
          <li className="advantages__item" data-reveal>
            <span className="advantages__icon" aria-hidden="true"><SvgIcon id="icon-shield" /></span>
            <h3 className="advantages__title">История заказов</h3>
            <p className="advantages__text">Все заказы, статусы отправки и трек-номера в одном месте.</p>
          </li>
          <li className="advantages__item" data-reveal>
            <span className="advantages__icon" aria-hidden="true"><SvgIcon id="icon-bolt" /></span>
            <h3 className="advantages__title">Адреса доставки</h3>
            <p className="advantages__text">Сохраните адрес, чтобы не вводить его каждый раз.</p>
          </li>
          <li className="advantages__item" data-reveal>
            <span className="advantages__icon" aria-hidden="true"><SvgIcon id="icon-support" /></span>
            <h3 className="advantages__title">Бонусы</h3>
            <p className="advantages__text">5% от суммы заказа возвращаются бонусами.</p>
          </li>
          <li className="advantages__item" data-reveal>
            <span className="advantages__icon" aria-hidden="true"><SvgIcon id="icon-return" /></span>
            <h3 className="advantages__title">Быстрый возврат</h3>
            <p className="advantages__text">Заявку на возврат или замену платы — в два клика.</p>
          </li>
        </ul>
      </section>
  );
}
