import { CATEGORIES, SORT_OPTIONS } from '../utils/productUtils.js';
import Icon from './Icon.jsx';

// Панель управления каталогом. Все поля controlled: значение приходит из props,
// изменение передаётся наверх через onChange — состояние хранит CatalogPage.
export default function CatalogControls({ filters, onChange, onReset, showCategory = true }) {
  return (
    <form className="controls" role="search" onSubmit={(event) => event.preventDefault()}>
      <div className="controls__search">
        <label className="visually-hidden" htmlFor="catalog-search">Поиск по названию</label>
        <Icon name="search" className="controls__search-icon" />
        <input
          id="catalog-search"
          className="input"
          type="search"
          placeholder="Поиск: ESP32, Raspberry, датчик…"
          autoComplete="off"
          value={filters.query}
          onChange={(event) => onChange({ query: event.target.value })}
        />
      </div>

      {showCategory && (
        <div className="controls__field">
          <label htmlFor="catalog-category">Категория</label>
          <select
            id="catalog-category"
            className="input"
            value={filters.category}
            onChange={(event) => onChange({ category: event.target.value })}
          >
            <option value="all">Все категории</option>
            {CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>{category.title}</option>
            ))}
          </select>
        </div>
      )}

      <div className="controls__field">
        <label htmlFor="catalog-sort">Сортировка</label>
        <select
          id="catalog-sort"
          className="input"
          value={filters.sort}
          onChange={(event) => onChange({ sort: event.target.value })}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>

      <label className="checkbox controls__check">
        <input
          type="checkbox"
          checked={filters.onlyAvailable}
          onChange={(event) => onChange({ onlyAvailable: event.target.checked })}
        />
        <span>Только в наличии</span>
      </label>

      <button className="button button--ghost controls__reset" type="button" onClick={onReset}>
        Сбросить
      </button>
    </form>
  );
}
