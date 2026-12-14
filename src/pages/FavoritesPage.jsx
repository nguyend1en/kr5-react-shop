import { Link } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts.js';
import { useShop } from '../hooks/useShop.js';
import { useToast } from '../hooks/useToast.js';
import ProductList from '../components/ProductList.jsx';
import { Breadcrumbs, EmptyState, ErrorMessage, ProductSkeleton } from '../components/StatusViews.jsx';
import { formatRub, plural } from '../utils/productUtils.js';

// Избранное: товары, отмеченные сердечком. Список id хранится в ShopContext и localStorage.
export default function FavoritesPage() {
  const { products, loading, error, reload } = useProducts();
  const { favorites, toggleFavorite, addToCart } = useShop();
  const { notify } = useToast();
  const items = favorites.map((id) => products.find((product) => product.id === id)).filter(Boolean);
  const available = items.filter((product) => product.isAvailable);
  const sum = available.reduce((total, product) => total + product.price, 0);

  function addAll() {
    available.forEach((product) => addToCart(product.id));
    notify(`В корзину добавлено ${available.length} ${plural(available.length, ['товар', 'товара', 'товаров'])} на ${formatRub(sum)}.`, { title: 'Добавлено в корзину', key: 'cart-added' });
  }

  function clearAll() {
    const before = [...favorites];
    before.forEach((id) => toggleFavorite(id));
    notify('Избранное очищено.', { type: 'warning', title: 'Избранное', action: { label: 'Вернуть', onClick: () => before.forEach((id) => toggleFavorite(id)) } });
  }

  return (
    <>
      <Breadcrumbs items={[{ to: '/', label: 'Главная' }, { to: '/catalog', label: 'Каталог' }, { label: 'Избранное' }]} />
      <h1 className="page-title">Избранное</h1>

      <section className="catalog" aria-labelledby="favorites-title">
        <div className="catalog__toolbar">
          <h2 className="catalog__title" id="favorites-title">Отмеченные товары</h2>
          <p className="catalog__count" role="status">
            {loading ? 'Загрузка…' : `${items.length} ${plural(items.length, ['товар', 'товара', 'товаров'])}`}
          </p>
          {items.length > 0 && (
            <div className="favorites-actions">
              {available.length > 0 && <button className="button button--primary" type="button" onClick={addAll}>Всё в корзину · {formatRub(sum)}</button>}
              <button className="cart__clear" type="button" onClick={clearAll}>Очистить избранное</button>
            </div>
          )}
        </div>

        {loading && <ProductSkeleton count={3} />}
        {!loading && error && <ErrorMessage message={error} onRetry={reload} />}
        {!loading && !error && items.length === 0 && (
          <EmptyState title="В избранном пока пусто" text="Нажмите на сердечко у товара в каталоге — он появится здесь. Список хранится в браузере." action={{ to: '/catalog', label: 'Перейти в каталог' }} />
        )}
        {!loading && !error && items.length > 0 && <ProductList products={items} id="favorites-grid" />}
        {items.length > 0 && <p className="catalog__source"><Link to="/catalog?favorites">Показать в каталоге с фильтрами →</Link></p>}
      </section>
    </>
  );
}
