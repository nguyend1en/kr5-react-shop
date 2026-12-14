import { Link } from 'react-router-dom';
import { useForm } from '../hooks/useForm.js';
import { useToast } from '../hooks/useToast.js';
import { validateSubscribe } from '../utils/formValidation.js';

// Подвал из КР №3–4 с формой подписки на рассылку.
export default function Footer() {
  const form = useForm({ email: '' }, validateSubscribe, 'subscribe');
  const { notify } = useToast();

  function handleSubmit(event) {
    event.preventDefault();
    if (!form.validateAll()) return;
    form.reset();
    notify('Готово! Первое письмо придёт с ближайшей рассылкой.', { title: 'Подписка оформлена' });
  }

  return (
    <footer className="site-footer">
      <div className="footer-cta">
        <div>
          <p className="footer-cta__label">{'// рассылка'}</p>
          <h2 className="footer-cta__title">Новые платы и проекты — раз в две недели</h2>
          <p className="footer-cta__text">Схемы подключения, поступления и скидки на наборы. Без спама, отписка в один клик.</p>
        </div>
        <form className="order-form subscribe" noValidate onSubmit={handleSubmit}>
          <label className="visually-hidden" htmlFor="subscribe-email">E-mail для рассылки</label>
          <input className="order-form__input" type="email" placeholder="you@mail.ru" autoComplete="email" {...form.field('email')} />
          <button className="button button--primary" type="submit">Подписаться</button>
          {form.errors.email && <p className="order-form__error" id="subscribe-email-error">{form.errors.email}</p>}
          <p className="subscribe__note">Нажимая «Подписаться», вы соглашаетесь получать письма PINOUT.</p>
        </form>
      </div>
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <Link className="site-footer__logo" to="/" aria-label="PINOUT — на главную"><svg className="logo-mark" viewBox="0 0 64 64" width="36" height="36" aria-hidden="true" focusable="false"><use href="#logo-mark" /></svg><span className="site-header__name">PIN<span className="site-header__name-accent">OUT</span></span></Link>
          <p className="site-footer__about">Электронные компоненты для мейкеров, студентов и инженеров. Платы, датчики и наборы, с которыми проект заработает с первого раза.</p>
          <p className="site-footer__status">Склад онлайн · отправка сегодня</p>
        </div>
        <nav className="site-footer__col" aria-labelledby="footer-catalog-title">
          <h2 className="site-footer__title" id="footer-catalog-title">Каталог</h2>
          <ul className="site-footer__list">
            <li><Link className="site-footer__link" to="/category/mcu">Микроконтроллеры</Link></li>
            <li><Link className="site-footer__link" to="/category/sbc">Raspberry Pi</Link></li>
            <li><Link className="site-footer__link" to="/category/sensors">Датчики и дисплеи</Link></li>
            <li><Link className="site-footer__link" to="/#kits">Готовые наборы</Link></li>
          </ul>
        </nav>
        <nav className="site-footer__col" aria-labelledby="footer-help-title">
          <h2 className="site-footer__title" id="footer-help-title">Покупателям</h2>
          <ul className="site-footer__list">
            <li><Link className="site-footer__link" to="/contacts#faq">Доставка и оплата</Link></li>
            <li><Link className="site-footer__link" to="/contacts#faq">Гарантия и возврат</Link></li>
            <li><Link className="site-footer__link" to="/contacts#feedback-title">Написать в техподдержку</Link></li>
            <li><Link className="site-footer__link" to="/#order-steps-title">Как оформить заказ</Link></li>
          </ul>
        </nav>
        <nav className="site-footer__col" aria-labelledby="footer-account-title">
          <h2 className="site-footer__title" id="footer-account-title">Аккаунт</h2>
          <ul className="site-footer__list">
            <li><Link className="site-footer__link" to="/account">Личный кабинет</Link></li>
            <li><Link className="site-footer__link" to="/cart">Корзина</Link></li>
            <li><Link className="site-footer__link" to="/account#favorites">Избранные товары</Link></li>
            <li><Link className="site-footer__link" to="/account#account-profile">История заказов</Link></li>
          </ul>
        </nav>
        <div className="site-footer__col">
          <h2 className="site-footer__title">Контакты</h2>
          <address className="site-footer__address">
            <p className="site-footer__contact"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><use href="#icon-pin" /></svg><span>Москва, ул. Мясницкая, 24</span></p>
            <p className="site-footer__contact"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><use href="#icon-phone" /></svg><a href="tel:+79251080380">+7 (925) 108-03-80</a></p>
            <p className="site-footer__contact"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><use href="#icon-clock" /></svg><span>Ежедневно 10:00–20:00</span></p>
            <p className="site-footer__contact"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><use href="#icon-mail" /></svg><a href="mailto:hello@pinout.ru">hello@pinout.ru</a></p>
          </address>
          <ul className="socials site-footer__socials">
            <li><a className="socials__link" href="https://t.me/" target="_blank" rel="noopener" aria-label="Telegram (в новой вкладке)"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><use href="#icon-telegram" /></svg></a></li>
            <li><a className="socials__link" href="https://vk.com/" target="_blank" rel="noopener" aria-label="ВКонтакте (в новой вкладке)"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><use href="#icon-vk" /></svg></a></li>
            <li><a className="socials__link" href="https://www.youtube.com/" target="_blank" rel="noopener" aria-label="YouTube (в новой вкладке)"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><use href="#icon-youtube" /></svg></a></li>
            <li><a className="socials__link" href="https://github.com/nguyend1en/kr3-responsive-shop" target="_blank" rel="noopener" aria-label="GitHub (в новой вкладке)"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><use href="#icon-github" /></svg></a></li>
          </ul>
        </div>
      </div>
      <div className="site-footer__bottom">
        <p className="site-footer__copy">&copy; 2026 PINOUT. Все права защищены.</p>
        <p className="site-footer__made">Собрано на <span>3,3&nbsp;В</span> и паяльнике</p>
      </div>
      <p className="site-footer__giant" aria-hidden="true">PINOUT</p>
    </footer>
  );
}
