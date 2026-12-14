import { CATEGORIES, PRICE_OPTIONS, SORT_OPTIONS } from '../utils/productUtils.js';

// Боковая панель фильтров из КР №4. Все поля controlled:
// значения приходят из props (filters), изменения уходят наверх через onChange.
export function CatalogFilters({ filters, onChange, onReset, lockCategory }) {
  return (
    <aside className="catalog-filters" aria-labelledby="filters-title">
      <h2 className="catalog-filters__title" id="filters-title">Фильтры</h2>
      <form className="catalog-filters__form" onSubmit={(event) => event.preventDefault()}>
        {!lockCategory && (
          <fieldset className="catalog-filters__group">
            <legend className="catalog-filters__legend">Категория</legend>
            {[['all', 'Все товары'], ...Object.entries(CATEGORIES)].map(([value, label]) => (
              <label className="catalog-filters__option" key={value}>
                <input className="catalog-filters__radio" type="radio" name="category" value={value}
                  checked={filters.category === value} onChange={() => onChange({ category: value })} /> {label}
              </label>
            ))}
          </fieldset>
        )}
        <fieldset className="catalog-filters__group">
          <legend className="catalog-filters__legend">Цена</legend>
          {PRICE_OPTIONS.map((option) => (
            <label className="catalog-filters__option" key={option.value}>
              <input className="catalog-filters__radio" type="radio" name="price" value={option.value}
                checked={filters.maxPrice === option.value} onChange={() => onChange({ maxPrice: option.value })} /> {option.label}
            </label>
          ))}
        </fieldset>
        <fieldset className="catalog-filters__group">
          <legend className="catalog-filters__legend">Связь и наличие</legend>
          {[['wifi', 'Wi‑Fi'], ['ble', 'Bluetooth'], ['inStock', 'Только в наличии']].map(([name, label]) => (
            <label className="catalog-filters__option" key={name}>
              <input className="catalog-filters__checkbox" type="checkbox" name={name}
                checked={filters[name]} onChange={(event) => onChange({ [name]: event.target.checked })} /> {label}
            </label>
          ))}
        </fieldset>
        <button className="button button--secondary catalog-filters__reset" type="button" onClick={onReset}>Сбросить фильтры</button>
      </form>
    </aside>
  );
}

// Поиск по названию и сортировка над списком товаров.
export default function CatalogControls({ filters, onChange }) {
  return (
    <div className="catalog__search">
      <label className="visually-hidden" htmlFor="catalog-search">Поиск по названию товара</label>
      <input className="order-form__input catalog__search-input" id="catalog-search" type="search"
        placeholder="Поиск: ESP32, Raspberry, датчик…" autoComplete="off"
        value={filters.query} onChange={(event) => onChange({ query: event.target.value })} />
      <label className="catalog__sort-label" htmlFor="catalog-sort">Сортировка</label>
      <select className="order-form__select catalog__sort" id="catalog-sort" value={filters.sort}
        onChange={(event) => onChange({ sort: event.target.value })}>
        {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </div>
  );
}
