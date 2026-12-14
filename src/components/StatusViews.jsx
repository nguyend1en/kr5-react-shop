import { Link } from 'react-router-dom';

// Скелетон: заготовки карточек, пока идёт загрузка.
export function ProductSkeleton({ count = 6 }) {
  return (
    <div role="status" aria-live="polite">
      <span className="visually-hidden">Загрузка товаров…</span>
      <div className="products-grid" aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className="skeleton-card">
            <div className="skeleton skeleton--image" />
            <div className="skeleton skeleton--line" />
            <div className="skeleton skeleton--line skeleton--short" />
            <div className="skeleton skeleton--button" />
          </div>
        ))}
      </div>
    </div>
  );
}

// Ошибка загрузки с кнопкой повторной попытки (в стиле пустого состояния каталога).
export function ErrorMessage({ message, onRetry, titleAs: Title = 'h2' }) {
  return (
    <div className="catalog-empty catalog-empty--error" role="alert">
      <p className="catalog-empty__icon" aria-hidden="true">!</p>
      <Title className="catalog-empty__title">Не удалось загрузить данные</Title>
      <p className="catalog-empty__text">{message}</p>
      {onRetry && (
        <div className="catalog-empty__actions">
          <button className="button button--primary" type="button" onClick={onRetry}>Повторить загрузку</button>
        </div>
      )}
    </div>
  );
}

// Пустое состояние: ничего не найдено, товар или категория не найдены.
export function EmptyState({ title, text, action, children, titleAs: Title = 'h2' }) {
  return (
    <div className="catalog-empty">
      <p className="catalog-empty__icon" aria-hidden="true">∅</p>
      <Title className="catalog-empty__title">{title}</Title>
      {text && <p className="catalog-empty__text">{text}</p>}
      {(action || children) && (
        <div className="catalog-empty__actions">
          {children}
          {action && <Link className="button button--primary" to={action.to}>{action.label}</Link>}
        </div>
      )}
    </div>
  );
}

// Хлебные крошки: items = [{ to, label }], последний — текущая страница
export function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Хлебные крошки">
      <ol className="breadcrumbs__list">
        {items.map((item, index) => (
          <li className="breadcrumbs__item" key={item.label}>
            {index < items.length - 1
              ? <Link className="breadcrumbs__link" to={item.to}>{item.label}</Link>
              : <span className="breadcrumbs__current" aria-current="page">{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
