// Обёртка поля формы: подпись, само поле (children), подсказка и текст ошибки.
// id ошибки связывается с полем через aria-describedby — его зачитывает экранный диктор.
export default function FormField({ id, label, required, error, hint, children }) {
  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      {label && (
        <label className="field__label" htmlFor={id}>
          {label}{required && <span className="field__required" aria-hidden="true"> *</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="field__hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="field__error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
