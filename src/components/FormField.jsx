// Поле формы в разметке КР №4: подпись, само поле (children), подсказка и текст ошибки.
// id ошибки связан с полем через aria-describedby — его зачитывает экранный диктор.
export default function FormField({ id, label, required, error, hint, wide, checkbox, children }) {
  let className = 'order-form__field';
  if (wide) className += ' order-form__field--wide';
  if (checkbox) className += ' order-form__field--checkbox';
  const labelNode = label && (
    <label className="order-form__label" htmlFor={id}>
      {label}
      {required && <> <span className="order-form__required" aria-hidden="true">*</span></>}
    </label>
  );
  return (
    <div className={className}>
      {!checkbox && labelNode}
      {children}
      {checkbox && labelNode}
      {hint && !error && <small className="order-form__hint" id={`${id}-hint`}>{hint}</small>}
      {error && <p className="order-form__error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

// сводка над кнопкой отправки: «Форма не отправлена: 3 ошибки…» или сообщение об успехе
export function FormMessage({ type, children }) {
  if (!children) return null;
  return <p className={`form-message form-message--${type}`} role={type === 'error' ? 'alert' : 'status'}>{children}</p>;
}
