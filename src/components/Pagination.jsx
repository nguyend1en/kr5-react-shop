export default function Pagination({ pages, current, onChange }) {
  if (pages <= 1) return null;
  const numbers = Array.from({ length: pages }, (_, index) => index + 1);
  return (
    <nav className="pagination" aria-label="Страницы каталога">
      <button type="button" className="pagination__button" disabled={current === 1}
        onClick={() => onChange(current - 1)} aria-label="Предыдущая страница">←</button>
      {numbers.map((number) => (
        <button
          key={number}
          type="button"
          className="pagination__button"
          aria-current={number === current ? 'page' : undefined}
          onClick={() => onChange(number)}
        >
          <span className="visually-hidden">Страница </span>{number}
        </button>
      ))}
      <button type="button" className="pagination__button" disabled={current === pages}
        onClick={() => onChange(current + 1)} aria-label="Следующая страница">→</button>
    </nav>
  );
}
