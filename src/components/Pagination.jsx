export default function Pagination({ pages, current, onChange }) {
  if (pages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Страницы каталога">
      <button className="pagination__button" type="button" disabled={current === 1}
        onClick={() => onChange(current - 1)} aria-label="Предыдущая страница">←</button>
      {Array.from({ length: pages }, (_, index) => index + 1).map((number) => (
        <button className="pagination__button" type="button" key={number}
          aria-current={number === current ? 'page' : undefined} onClick={() => onChange(number)}>
          <span className="visually-hidden">Страница </span>{number}
        </button>
      ))}
      <button className="pagination__button" type="button" disabled={current === pages}
        onClick={() => onChange(current + 1)} aria-label="Следующая страница">→</button>
    </nav>
  );
}
