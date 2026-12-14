import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts.js';
import { useShop } from '../hooks/useShop.js';
import CatalogControls from '../components/CatalogControls.jsx';
import ProductList from '../components/ProductList.jsx';
import Pagination from '../components/Pagination.jsx';
import { EmptyState, ErrorMessage, ProductSkeleton } from '../components/StatusViews.jsx';
import { dataSource } from '../api/productsApi.js';
import {
  CATEGORIES, SORT_OPTIONS, filterProducts, getCategoryTitle, paginate, plural, sortProducts,
} from '../utils/productUtils.js';

const DEFAULT_FILTERS = { query: '', category: 'all', sort: 'default', onlyAvailable: false };

// начальные фильтры из адреса: /catalog?q=esp&category=mcu&sort=price-asc
function filtersFromParams(params) {
  const category = params.get('category');
  const sort = params.get('sort');
  return {
    ...DEFAULT_FILTERS,
    query: params.get('q') ?? '',
    category: CATEGORIES.some((item) => item.id === category) ? category : 'all',
    sort: SORT_OPTIONS.some((item) => item.value === sort) ? sort : 'default',
  };
}

// Каталог. mode="favorites" — страница избранного, на маршруте /category/:categoryId
// категория берётся из параметра маршрута.
export default function CatalogPage({ mode = 'catalog' }) {
  const { categoryId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, loading, error, reload } = useProducts();
  const { favorites } = useShop();

  const [filters, setFilters] = useState(() => filtersFromParams(searchParams));
  // номер страницы привязан к категории: при переходе в другую категорию — первая страница
  const [pageState, setPageState] = useState({ scope: categoryId, number: 1 });
  const page = pageState.scope === categoryId ? pageState.number : 1;
  const setPage = (number) => setPageState({ scope: categoryId, number });

  const fixedCategory = categoryId ? CATEGORIES.find((item) => item.id === categoryId) : null;
  const isFavorites = mode === 'favorites';

  // выбор пользователя записывается в адрес — ссылку на результат можно отправить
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

  const visible = useMemo(() => {
    const filtered = filterProducts(products, {
      query: filters.query,
      category: fixedCategory ? fixedCategory.id : filters.category,
      onlyAvailable: filters.onlyAvailable,
      favoriteIds: isFavorites ? favorites : null,
    });
    return sortProducts(filtered, filters.sort);
  }, [products, filters, fixedCategory, isFavorites, favorites]);

  const { pages, current, items } = paginate(visible, page);

  function updateFilters(changes) {
    setFilters((prev) => ({ ...prev, ...changes }));
    setPage(1);
  }

  function resetFilters() {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  }

  if (categoryId && !fixedCategory) {
    return (
      <section className="container page">
        <EmptyState titleAs="h1" title="Категория не найдена" text={`Категории «${categoryId}» нет в каталоге.`} action={{ to: '/catalog', label: 'Перейти в каталог' }} />
      </section>
    );
  }

  let title = 'Каталог';
  if (fixedCategory) title = fixedCategory.title;
  else if (isFavorites) title = 'Избранное';
  else if (filters.category !== 'all') title = getCategoryTitle(filters.category);

  return (
    <section className="container page" aria-labelledby="catalog-title">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        {(fixedCategory || isFavorites) && <Link to="/catalog">Каталог</Link>}
        <span aria-current="page">{title}</span>
      </nav>

      <div className="page__head">
        <h1 className="page__title" id="catalog-title">{title}</h1>
        {fixedCategory && <p className="page__lead">{fixedCategory.text}</p>}
        {isFavorites && <p className="page__lead">Товары, отмеченные сердечком. Список хранится в браузере.</p>}
      </div>

      {fixedCategory && (
        <ul className="chips" aria-label="Другие категории">
          {CATEGORIES.map((category) => (
            <li key={category.id}>
              <Link className={`chip${category.id === fixedCategory.id ? ' chip--active' : ''}`} to={`/category/${category.id}`}
                aria-current={category.id === fixedCategory.id ? 'page' : undefined}>{category.title}</Link>
            </li>
          ))}
        </ul>
      )}

      <CatalogControls filters={filters} onChange={updateFilters} onReset={resetFilters} showCategory={!fixedCategory && !isFavorites} />

      <div className="catalog__bar">
        <p className="catalog__count" role="status">
          {loading ? 'Загрузка…' : `Найдено: ${visible.length} ${plural(visible.length, ['товар', 'товара', 'товаров'])}`}
        </p>
        <p className="catalog__source">Источник данных: {dataSource === 'backend' ? 'backend API' : 'products.json (mock)'}</p>
      </div>

      {loading && <ProductSkeleton />}
      {!loading && error && <ErrorMessage message={error} onRetry={reload} />}
      {!loading && !error && visible.length === 0 && (
        isFavorites && favorites.length === 0
          ? <EmptyState title="В избранном пусто" text="Нажмите на сердечко у товара, чтобы сохранить его." action={{ to: '/catalog', label: 'Перейти в каталог' }} />
          : (
            <EmptyState title="Ничего не найдено" text={filters.query ? `По запросу «${filters.query}» товаров нет. Попробуйте другое слово.` : 'Под выбранные условия не подошёл ни один товар.'}>
              <button className="button button--primary" type="button" onClick={resetFilters}>Сбросить фильтры</button>
            </EmptyState>
          )
      )}
      {!loading && !error && visible.length > 0 && (
        <>
          <ProductList products={items} />
          <Pagination pages={pages} current={current} onChange={setPage} />
        </>
      )}
    </section>
  );
}
