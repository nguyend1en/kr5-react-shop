import { useEffect, useRef } from 'react';
import FormField, { FormMessage } from './FormField.jsx';
import { useForm } from '../hooks/useForm.js';
import { useToast } from '../hooks/useToast.js';
import { TODAY, plural, validateQuickOrder } from '../utils/formValidation.js';

const EMPTY = { name: '', email: '', phone: '', date: '', topic: 'product', comment: '', agreement: false };

// Окно «Купить в один клик» (<dialog>) со страницы товара.
export default function QuickOrderDialog({ product, open, onClose }) {
  const dialogRef = useRef(null);
  const form = useForm(EMPTY, validateQuickOrder, 'dlg');
  const { notify } = useToast();

  // открытие и закрытие настоящего модального окна браузера
  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function handleSubmit(event) {
    event.preventDefault();
    if (!form.validateAll()) return;
    notify(`Заявка на «${product.title}» отправлена. Перезвоним в течение 15 минут.`, { title: 'Заявка принята' });
    form.reset();
    onClose();
  }

  const count = form.submitted ? form.errorCount : 0;
  return (
    <dialog
      className="order-dialog"
      ref={dialogRef}
      aria-labelledby="order-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose(); // клик по затемнённому фону
      }}
    >
      <h2 className="order-dialog__title" id="order-dialog-title">Купить в один клик</h2>
      <p className="order-form__note">Товар: <strong>{product.title}</strong></p>
      <form className="order-form" noValidate onSubmit={handleSubmit}>
        <FormField id="dlg-name" label="Имя" required error={form.errors.name}>
          <input className="order-form__input" type="text" placeholder="Введите ваше имя" autoComplete="given-name" {...form.field('name')} />
        </FormField>
        <FormField id="dlg-email" label="E-mail" required error={form.errors.email}>
          <input className="order-form__input" type="email" placeholder="example@mail.ru" autoComplete="email" {...form.field('email')} />
        </FormField>
        <FormField id="dlg-phone" label="Телефон" required error={form.errors.phone} hint="Формат: +7 (900) 000-00-00">
          <input className="order-form__input" type="tel" inputMode="tel" placeholder="+7 (900) 000-00-00" autoComplete="tel" {...form.field('phone')} />
        </FormField>
        <FormField id="dlg-date" label="Дата связи" error={form.errors.date}>
          <input className="order-form__input" type="date" min={TODAY} {...form.field('date')} />
        </FormField>
        <FormField id="dlg-topic" label="Тема заявки" required wide error={form.errors.topic}>
          <select className="order-form__select" {...form.field('topic')}>
            <option value="">Выберите тему</option>
            <option value="product">Заказ товара</option>
            <option value="consultation">Консультация</option>
            <option value="delivery">Доставка</option>
          </select>
        </FormField>
        <FormField id="dlg-comment" label="Комментарий" wide error={form.errors.comment}>
          <textarea className="order-form__textarea" rows="4" placeholder="Например: нужен кабель USB или распаянные гребёнки" {...form.field('comment')} />
        </FormField>
        <FormField id="dlg-agreement" label="Я согласен на обработку данных" required checkbox error={form.errors.agreement}>
          <input className="order-form__checkbox" {...form.checkbox('agreement')} />
        </FormField>
        <FormMessage type="error">
          {count > 0 && `Форма не отправлена: ${count} ${plural(count, ['ошибка', 'ошибки', 'ошибок'])}. Исправьте поля, отмеченные красным.`}
        </FormMessage>
        <div className="order-form__actions">
          <button className="button button--secondary" type="button" onClick={onClose}>Закрыть</button>
          <button className="button button--primary" type="submit">Отправить заявку</button>
        </div>
      </form>
    </dialog>
  );
}
