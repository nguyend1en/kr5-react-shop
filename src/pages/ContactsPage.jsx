import FormField, { FormMessage } from '../components/FormField.jsx';
import { Breadcrumbs } from '../components/StatusViews.jsx';
import { useForm } from '../hooks/useForm.js';
import { useToast } from '../hooks/useToast.js';
import { plural, validateFeedback } from '../utils/formValidation.js';
import { useState } from 'react';

const EMPTY = { name: '', email: '', topic: '', message: '', agreement: false };

// Форма «Напишите в техподдержку»
function FeedbackForm() {
  const form = useForm(EMPTY, validateFeedback, 'fb');
  const { notify } = useToast();
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setSent(false);
    if (!form.validateAll()) return;
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setSent(true);
      form.reset();
      notify('Сообщение отправлено! Техподдержка ответит на e-mail в течение рабочего дня.');
    }, 800);
  }

  const count = form.submitted ? form.errorCount : 0;
  return (
    <form className="order-form feedback__form" noValidate onSubmit={handleSubmit}>
      <FormField id="fb-name" label="Имя" required error={form.errors.name}>
        <input className="order-form__input" type="text" placeholder="Как к вам обращаться" autoComplete="given-name" {...form.field('name')} />
      </FormField>
      <FormField id="fb-email" label="E-mail" required error={form.errors.email}>
        <input className="order-form__input" type="email" placeholder="example@mail.ru" autoComplete="email" {...form.field('email')} />
      </FormField>
      <FormField id="fb-topic" label="Тема" required wide error={form.errors.topic}>
        <select className="order-form__select" {...form.field('topic')}>
          <option value="">Выберите тему</option>
          <option value="choose">Помогите выбрать плату</option>
          <option value="wiring">Схема подключения</option>
          <option value="order">Заказ и доставка</option>
          <option value="return">Гарантия и возврат</option>
        </select>
      </FormField>
      <FormField id="fb-message" label="Сообщение" required wide error={form.errors.message}>
        <textarea className="order-form__textarea" rows="5" placeholder="Опишите проект или вопрос" {...form.field('message')} />
      </FormField>
      <FormField id="fb-agreement" label="Я согласен на обработку персональных данных" required checkbox error={form.errors.agreement}>
        <input className="order-form__checkbox" {...form.checkbox('agreement')} />
      </FormField>
      <FormMessage type="error">{count > 0 && `Форма не отправлена: ${count} ${plural(count, ['ошибка', 'ошибки', 'ошибок'])}. Исправьте поля, отмеченные красным.`}</FormMessage>
      <FormMessage type="success">{sent && 'Сообщение отправлено! Техподдержка ответит на e-mail в течение рабочего дня.'}</FormMessage>
      <div className="order-form__actions">
        <button className="button button--primary" type="submit" disabled={sending}>{sending ? 'Отправляем…' : 'Отправить сообщение'}</button>
      </div>
    </form>
  );
}

export default function ContactsPage() {
  return (
    <>
        <Breadcrumbs items={[{ to: '/', label: 'Главная' }, { label: 'Контакты' }]} />
        <h1 className="page-title">Контакты</h1>

        <section className="map-block map-block--wide" aria-labelledby="map-title">
          <h2 className="section__title" id="map-title">Пункт выдачи на карте</h2>
          <div className="map-block__frame">
            <iframe className="map-block__iframe" src="https://yandex.ru/map-widget/v1/?ll=37.634700%2C55.762700&z=16&pt=37.634700%2C55.762700%2Cpm2rdm" title="Яндекс Карта: пункт выдачи PINOUT, Москва, ул. Мясницкая, 24" loading="lazy" allowFullScreen></iframe>
          </div>
          <a className="map-block__link" href="https://yandex.ru/maps/?pt=37.634700,55.762700&z=17&l=map" target="_blank" rel="noopener noreferrer">Открыть в Яндекс Картах<span className="visually-hidden"> (в новой вкладке)</span></a>
        </section>

        <section className="section route-block" id="route" aria-labelledby="route-title">
          <h2 className="section__title" id="route-title">Как добраться</h2>
          <ol className="route">
            <li className="route__step" data-reveal><strong>Метро «Чистые пруды» или «Тургеневская».</strong> Выходите в сторону Мясницкой улицы — на карте это верхний правый угол.</li>
            <li className="route__step" data-reveal><strong>Идите по Мясницкой к Лубянке.</strong> 4–5 минут пешком по чётной стороне улицы, ориентир — здание НИУ ВШЭ.</li>
            <li className="route__step" data-reveal><strong>Дом 24 — синяя метка на карте.</strong> Вход со двора через арку, на двери табличка «PINOUT · пункт выдачи».</li>
            <li className="route__step" data-reveal><strong>Назовите номер заказа.</strong> Пункт работает ежедневно 10:00–20:00, заказ хранится 7 дней.</li>
          </ol>
        </section>

        <section className="section" aria-labelledby="contacts-info-title">
          <h2 className="section__title" id="contacts-info-title">Как с нами связаться</h2>
          <dl className="contact-list contact-list--row">
              <div className="contact-list__item" data-reveal>
                <dt className="contact-list__term">Адрес</dt>
                <dd className="contact-list__value"><address className="contact-list__address">г. Москва, ул. Мясницкая, д. 24, пункт выдачи PINOUT</address></dd>
              </div>
              <div className="contact-list__item" data-reveal>
                <dt className="contact-list__term">Телефон</dt>
                <dd className="contact-list__value"><a className="contact-list__link" href="tel:+79251080380">+7 (925) 108-03-80</a></dd>
              </div>
              <div className="contact-list__item" data-reveal>
                <dt className="contact-list__term">Режим работы</dt>
                <dd className="contact-list__value">Ежедневно 10:00–20:00</dd>
              </div>
              <div className="contact-list__item" data-reveal>
                <dt className="contact-list__term">E-mail</dt>
                <dd className="contact-list__value"><a className="contact-list__link" href="mailto:hello@pinout.ru">hello@pinout.ru</a></dd>
              </div>
          </dl>
        </section>

        <section className="section feedback" aria-labelledby="feedback-title">
          <h2 className="section__title" id="feedback-title">Напишите в техподдержку</h2>
          <p className="feedback__text">Опишите вопрос — поможем с выбором платы, подключением, драйверами, заказом или возвратом. Поля со звёздочкой <span className="order-form__required" aria-hidden="true">*</span> обязательны.</p>
          <FeedbackForm />
        </section>

        <section className="section" id="faq" aria-labelledby="faq-title">
          <h2 className="section__title" id="faq-title">Частые вопросы</h2>
          <div className="faq">
            <details className="faq__item">
              <summary className="faq__question">Платы оригинальные?</summary>
              <p className="faq__answer">Да. ESP32-DevKitC, Arduino и Raspberry Pi мы закупаем у официальных дистрибьюторов, на каждую плату действует гарантия 12 месяцев.</p>
            </details>
            <details className="faq__item">
              <summary className="faq__question">Компьютер не видит ESP32. Что делать?</summary>
              <p className="faq__answer">Установите драйвер USB-UART CP210x с сайта Silicon Labs и используйте кабель с передачей данных, а не только зарядный. Если не помогло — напишите в чат.</p>
            </details>
            <details className="faq__item">
              <summary className="faq__question">Сколько стоит доставка?</summary>
              <p className="faq__answer">Курьер по Москве — 300 ₽, при заказе от 5 000 ₽ — бесплатно. Самовывоз с Мясницкой бесплатный.</p>
            </details>
            <details className="faq__item">
              <summary className="faq__question">Можно ли вернуть товар?</summary>
              <p className="faq__answer">Да, в течение 14 дней, если плату не паяли и сохранена упаковка. Заводской брак меняем в течение гарантийного срока.</p>
            </details>
            <details className="faq__item">
              <summary className="faq__question">Какие способы оплаты доступны?</summary>
              <p className="faq__answer">Карта «Мир», СБП или наличные при получении. Онлайн-оплата появится после подключения backend.</p>
            </details>
          </div>
        </section>
    </>
  );
}
