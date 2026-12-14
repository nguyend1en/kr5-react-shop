import { Link, useLocation } from 'react-router-dom';

export default function NotFoundPage() {
  const { pathname } = useLocation();
  return (
    <section className="container page not-found" aria-labelledby="nf-title">
      <p className="not-found__code" aria-hidden="true">404</p>
      <h1 className="page__title" id="nf-title">Страница не найдена</h1>
      <p className="page__lead">Адреса <code>{pathname}</code> на сайте нет. Проверьте ссылку или перейдите в каталог.</p>
      <div className="not-found__actions">
        <Link className="button button--primary" to="/catalog">В каталог</Link>
        <Link className="button button--ghost" to="/">На главную</Link>
      </div>
    </section>
  );
}
