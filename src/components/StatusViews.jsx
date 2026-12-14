import { Link } from 'react-router-dom';

// Скелетон: серые заготовки карточек, пока идёт загрузка.
export function ProductSkeleton({ count = 6 }) {
  return (
    <div role="status" aria-live="polite">
      <span className="visually-hidden">Загрузка товаров…</span>
      <ul className="product-grid" aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <li key={index} className="skeleton-card">
            <div className="skeleton skeleton--image" />
            <div className="skeleton skeleton--line" />
            <div className="skeleton skeleton--line skeleton--short" />
            <div className="skeleton skeleton--button" />
          </li>
        ))}
      </ul>
    </div>
  );
}

// Ошибка загрузки с кнопкой повторной попытки.
export function ErrorMessage({ message, onRetry, titleAs: Title = 'h2' }) {
  return (
    <div className="state state--error" role="alert">
      <p className="state__icon" aria-hidden="true">!</p>
      <Title className="state__title">Не удалось загрузить данные</Title>
      <p className="state__text">{message}</p>
      {onRetry && <button className="button button--primary" type="button" onClick={onRetry}>Повторить загрузку</button>}
    </div>
  );
}

// Пустое состояние: ничего не найдено, пустая корзина и т. п.
export function EmptyState({ title, text, action, children, titleAs: Title = 'h2' }) {
  return (
    <div className="state">
      <p className="state__icon" aria-hidden="true">∅</p>
      <Title className="state__title">{title}</Title>
      {text && <p className="state__text">{text}</p>}
      {children}
      {action && <Link className="button button--primary" to={action.to}>{action.label}</Link>}
    </div>
  );
}
