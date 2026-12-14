import { Link, useLocation } from 'react-router-dom';
import { Breadcrumbs } from '../components/StatusViews.jsx';

// Страница 404 — маршрут «*» ловит все неизвестные адреса.
export default function NotFoundPage() {
  const { pathname } = useLocation();
  return (
    <>
      <Breadcrumbs items={[{ to: '/', label: 'Главная' }, { label: 'Страница не найдена' }]} />
      <section className="not-found" aria-labelledby="nf-title">
        <p className="not-found__code" aria-hidden="true">404</p>
        <h1 className="page-title" id="nf-title">Страница не найдена</h1>
        <p className="not-found__text">Адреса <code>{pathname}</code> на сайте нет — как контакта, который не распаяли. Проверьте ссылку или перейдите в каталог.</p>
        <div className="not-found__actions">
          <Link className="button button--primary" to="/catalog">Открыть каталог</Link>
          <Link className="button button--secondary" to="/">На главную</Link>
        </div>
      </section>
    </>
  );
}
