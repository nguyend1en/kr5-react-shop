import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts.js';
import { useShop } from '../hooks/useShop.js';
import CatalogControls, { CatalogFilters } from '../components/CatalogControls.jsx';
import ProductList from '../components/ProductList.jsx';
import Pagination from '../components/Pagination.jsx';
import SvgIcon from '../components/SvgIcon.jsx';
import { Breadcrumbs, EmptyState, ErrorMessage, ProductSkeleton } from '../components/StatusViews.jsx';
import { dataSource } from '../api/productsApi.js';
import {
  CATEGORIES, DEFAULT_FILTERS, filterProducts, isSort, paginate, plural, sortProducts,
} from '../utils/productUtils.js';

// начальные фильтры из адреса: /catalog?q=esp&category=mcu&sort=price-asc
function filtersFromParams(params) {
  const category = params.get('category');
  const sort = params.get('sort');
  return {
    ...DEFAULT_FILTERS,
    query: params.get('q') ?? '',
    category: CATEGORIES[category] ? category : 'all',
    sort: isSort(sort) ? sort : 'default',
    onlyFavs: params.has('favorites'),
  };
}

// Каталог. На маршруте /category/:categoryId категория берётся из параметра маршрута.
export default function CatalogPage() {
  const { categoryId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, loading, error, reload } = useProducts();
  const { favorites } = useShop();

  const [filters, setFilters] = useState(() => filtersFromParams(searchParams));
  // номер страницы привязан к категории: в другой категории — снова первая страница
  const [pageState, setPageState] = useState({ scope: categoryId, number: 1 });
  const page = pageState.scope === categoryId ? pageState.number : 1;
  const setPage = (number) => {
    setPageState({ scope: categoryId, number });
    document.getElementById('catalog-title')?.scrollIntoView({ block: 'start' });
  };

  const fixedCategory = categoryId && CATEGORIES[categoryId] ? categoryId : null;

  // выбор записывается в адрес (?q=…&category=…&sort=…), остальные параметры сохраняются
  useEffect(() => {
    setSearchParams((current) => {
      const params = new URLSearchParams(current);
      const set = (key, value, empty) => (value && value !== empty ? params.set(key, value) : params.delete(key));
      set('q', filters.query, '');
      set('category', fixedCategory ? '' : filters.category, 'all');
      set('sort', filters.sort, 'default');
      return params;
    }, { replace: true });
  }, [filters, fixedCategory, setSearchParams]);

  const list = useMemo(() => {
    const active = fixedCategory ? { ...filters, category: fixedCategory } : filters;
    return sortProducts(filterProducts(products, active, favorites), filters.sort);
  }, [products, filters, fixedCategory, favorites]);
  const { pages, current, items } = paginate(list, page);

  function update(changes) {
    setFilters((prev) => ({ ...prev, ...changes }));
    setPageState({ scope: categoryId, number: 1 });
  }

  function reset() {
    setFilters(DEFAULT_FILTERS);
    setPageState({ scope: categoryId, number: 1 });
  }

  if (categoryId && !fixedCategory) {
    return (
      <>
        <Breadcrumbs items={[{ to: '/', label: 'Главная' }, { to: '/catalog', label: 'Каталог' }, { label: 'Категория не найдена' }]} />
        <EmptyState titleAs="h1" title="Категория не найдена" text={`Категории «${categoryId}» нет в каталоге.`} action={{ to: '/catalog', label: 'Перейти в каталог' }} />
      </>
    );
  }

  const categoryTitle = fixedCategory || filters.category !== 'all' ? CATEGORIES[fixedCategory || filters.category] : null;
  let emptyText = 'Под выбранные фильтры не подошёл ни один товар. Попробуйте ослабить условия.';
  if (filters.onlyFavs && favorites.length === 0) emptyText = 'В избранном пока пусто. Нажмите на сердечко у товара, чтобы сохранить его.';
  else if (filters.query) emptyText = `По запросу «${filters.query}» с выбранными фильтрами ничего нет. Попробуйте другое слово или сбросьте фильтры.`;

  const crumbs = fixedCategory
    ? [{ to: '/', label: 'Главная' }, { to: '/catalog', label: 'Каталог' }, { label: CATEGORIES[fixedCategory] }]
    : [{ to: '/', label: 'Главная' }, { label: 'Каталог' }];

  return (
    <>
      <Breadcrumbs items={crumbs} />
      <h1 className="page-title">{fixedCategory ? CATEGORIES[fixedCategory] : 'Каталог компонентов'}</h1>

      <div className="catalog-layout">
        <CatalogFilters filters={filters} onChange={update} onReset={reset} lockCategory={Boolean(fixedCategory)} />

        <section className="catalog" aria-labelledby="catalog-title">
          <CatalogControls filters={filters} onChange={update} />

          <div className="catalog__toolbar">
            <h2 className="catalog__title" id="catalog-title">{categoryTitle || 'Все товары'}</h2>
            <p className="catalog__count" role="status">
              {loading ? 'Загрузка…' : `Найдено: ${list.length} ${plural(list.length, ['товар', 'товара', 'товаров'])}`}
            </p>
            <button className="catalog__fav-filter" type="button" aria-pressed={filters.onlyFavs}
              aria-controls="catalog-grid" onClick={() => update({ onlyFavs: !filters.onlyFavs })}>
              <SvgIcon id="icon-heart" size={18} /> Только избранное <span className="catalog__fav-count fav-count">{favorites.length}</span>
            </button>
          </div>

          <p className="catalog__source">Источник данных: {dataSource === 'backend' ? 'сервер Go (backend API)' : 'products.json (mock API)'}</p>

          {loading && <ProductSkeleton />}
          {!loading && error && <ErrorMessage message={error} onRetry={reload} />}
          {!loading && !error && list.length === 0 && (
            <div className="catalog-empty">
              <p className="catalog-empty__icon" aria-hidden="true">∅</p>
              <h3 className="catalog-empty__title">Ничего не найдено</h3>
              <p className="catalog-empty__text">{emptyText}</p>
              <div className="catalog-empty__actions">
                <button className="button button--primary" type="button" onClick={reset}>Сбросить фильтры</button>
              </div>
              <p className="catalog-empty__hint">Часто ищут:</p>
              <ul className="catalog-empty__chips">
                {['ESP32', 'Raspberry', 'Датчик', 'Arduino'].map((query) => (
                  <li key={query}>
                    <button className="catalog-empty__chip" type="button" onClick={() => { setFilters({ ...DEFAULT_FILTERS, query }); setPageState({ scope: categoryId, number: 1 }); }}>{query}</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {!loading && !error && list.length > 0 && (
            <>
              <ProductList products={items} id="catalog-grid" />
              <Pagination pages={pages} current={current} onChange={setPage} />
            </>
          )}
        </section>
      </div>
    </>
  );
}
