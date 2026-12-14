# КР №5. SPA интернет-магазина на React — PINOUT

## Студент

ФИО: Нгуен Динь Зьен
Группа: ЭФБО-07-25

## Выбранный вариант

**React** (React 19 + Vite + React Router).

- Опубликованная версия: <https://nguyend1en.github.io/kr5-react-shop/>
- Репозиторий: <https://github.com/nguyend1en/kr5-react-shop>
- Предыдущие работы: [КР №3](https://github.com/nguyend1en/kr3-responsive-shop) · [КР №4](https://github.com/nguyend1en/kr4-js-shop)

## Описание проекта

Учебное SPA-приложение интернет-магазина, разработанное в рамках дисциплины «Фронтенд и бэкенд разработка».

Тема КР №5 — «React или Vue SPA интернет-магазина». Проект продолжает предметную область КР №1–4: **PINOUT — магазин электронных компонентов для мейкеров** (платы ESP32, Arduino и Raspberry Pi, датчики, дисплеи, наборы). Многостраничный сайт из КР №3–4 переведён в компонентную архитектуру: одна HTML-страница, а страницы переключает React Router без перезагрузки. Дизайн («осциллограф»: тёмный фон, бирюзовый акцент, шрифты Unbounded / Manrope / JetBrains Mono) сохранён.

## Запуск проекта

Нужен Node.js 20 или новее.

```bash
npm install
npm run dev
```

Приложение откроется по адресу <http://localhost:5173/>.

| Команда | Что делает |
| --- | --- |
| `npm run dev` | dev-сервер Vite с горячей перезагрузкой |
| `npm run build` | сборка в папку `dist` (+ `404.html` для GitHub Pages) |
| `npm run preview` | просмотр сборки: <http://localhost:4173/kr5-react-shop/> |
| `npm run lint` | проверка кода (oxlint) |

## Основные возможности

- каталог товаров из `public/products.json` через API-слой;
- поиск по названию, фильтрация по категории и наличию, сортировка по цене, названию и рейтингу;
- пустое состояние, состояния загрузки (скелетон) и ошибки с повторной загрузкой;
- страница товара по параметру маршрута `/catalog/:productId`, обработка несуществующего товара;
- форма заявки с валидацией, маской телефона, черновиком в `localStorage` и имитацией отправки;
- маршрутизация и страница 404;
- корзина, промокоды, избранное, пагинация, страницы категорий, светлая и тёмная тема;
- подготовка к backend API: учебный сервер на Go подключается одной переменной окружения.

## Маршруты

| Маршрут | Компонент | Назначение |
| --- | --- | --- |
| `/` | `HomePage` | главная: категории и популярные товары |
| `/catalog` | `CatalogPage` | каталог с поиском, фильтром, сортировкой и пагинацией |
| `/catalog/:productId` | `ProductPage` | страница товара (`/catalog/1` — ESP32, `/catalog/999` — «Товар не найден») |
| `/category/:categoryId` | `CatalogPage` | страница категории (`/category/sensors`) |
| `/favorites` | `CatalogPage mode="favorites"` | избранные товары |
| `/order` | `OrderPage` | форма заявки (`/order?product=3`, `/order?from=cart`) |
| `/cart` | `CartPage` | корзина |
| `*` | `NotFoundPage` | страница 404 (`/unknown-page`) |

Все маршруты вложены в `Layout` — общий каркас с шапкой и подвалом, страница выводится в `<Outlet />`.

## Структура проекта

```text
kr5-react-shop/
├── public/
│   ├── products.json            — данные каталога (mock API)
│   ├── images/products/         — фото товаров WebP + JPEG, 480 и 960 px
│   └── favicon.svg
├── src/
│   ├── api/
│   │   └── productsApi.js       — getProducts(), getProductById()
│   ├── components/
│   │   ├── CatalogControls.jsx  — поиск, категория, сортировка, «только в наличии»
│   │   ├── FormField.jsx        — поле формы: подпись, подсказка, ошибка
│   │   ├── Header.jsx           — шапка: навигация, тема, корзина, мобильное меню
│   │   ├── Footer.jsx
│   │   ├── Icon.jsx             — SVG-иконки
│   │   ├── Layout.jsx           — каркас страниц (Header + Outlet + Footer)
│   │   ├── Pagination.jsx
│   │   ├── ProductCard.jsx      — карточка товара
│   │   ├── ProductList.jsx      — сетка карточек
│   │   └── StatusViews.jsx      — скелетон, ошибка, пустое состояние
│   ├── context/
│   │   ├── ShopContext.jsx      — провайдер: корзина, избранное, промокод, тема
│   │   └── shopContextObject.js
│   ├── hooks/
│   │   ├── useProducts.js       — загрузка: loading / error / reload
│   │   └── useShop.js           — доступ к контексту магазина
│   ├── pages/
│   │   ├── CartPage.jsx
│   │   ├── CatalogPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── NotFoundPage.jsx
│   │   ├── OrderPage.jsx
│   │   └── ProductPage.jsx
│   ├── utils/
│   │   ├── a11y.js              — aria-атрибуты полей с ошибкой
│   │   ├── cartUtils.js         — расчёт корзины, промокоды
│   │   ├── formValidation.js    — правила проверки формы, маска телефона
│   │   ├── productUtils.js      — поиск, фильтр, сортировка, пагинация, формат цены
│   │   └── storage.js           — безопасная работа с localStorage
│   ├── App.jsx                  — маршруты
│   ├── App.css                  — стили компонентов и страниц
│   ├── index.css                — переменные, темы, базовые стили
│   └── main.jsx                 — точка входа: BrowserRouter + ShopProvider
├── server/main.go               — учебный backend API на Go
├── scripts/spa-fallback.js      — 404.html для GitHub Pages
├── .github/workflows/deploy.yml — автодеплой на GitHub Pages
├── .env.example                 — пример адреса API
├── go.mod
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Компоненты

| Компонент | Props | Что делает |
| --- | --- | --- |
| `Layout` | — | шапка, `<Outlet />` текущей страницы, подвал; прокрутка наверх при смене страницы |
| `Header` | — | навигация `NavLink` (активный пункт подсвечивается), счётчики корзины и избранного, переключатель темы, мобильное меню |
| `ProductList` | `products`, `columns` | сетка карточек; `key={product.id}` |
| `ProductCard` | `product` | фото, категория, название, описание, статус наличия, рейтинг, цена, скидка; «Подробнее», «В корзину», сердечко |
| `CatalogControls` | `filters`, `onChange`, `onReset`, `showCategory` | controlled-поля: поиск, категория, сортировка, «только в наличии» |
| `Pagination` | `pages`, `current`, `onChange` | номера страниц, «←» и «→» |
| `ProductSkeleton` | `count` | заготовки карточек во время загрузки |
| `ErrorMessage` | `message`, `onRetry` | ошибка загрузки и кнопка «Повторить загрузку» |
| `EmptyState` | `title`, `text`, `action` | пустой результат, пустая корзина, «Товар не найден» |
| `FormField` | `id`, `label`, `required`, `error`, `hint` | подпись, поле (children), подсказка и текст ошибки |

Данные передаются сверху вниз через props: `CatalogPage` хранит фильтры в `useState` и передаёт их в `CatalogControls`, а изменения получает обратно через `onChange`. Общее состояние магазина (корзина, избранное, промокод, тема) — в контексте `ShopContext`, его читает хук `useShop()`.

## Данные

`public/products.json` — массив из 8 товаров, 4 категории (`mcu`, `sbc`, `sensors`, `kits`):

```json
{
  "id": 1,
  "slug": "esp32",
  "title": "ESP32-DevKitC V4",
  "category": "mcu",
  "price": 890,
  "oldPrice": 0,
  "isAvailable": true,
  "rating": 4.8,
  "badge": "hit",
  "description": "Плата на модуле ESP32-WROOM-32E: Wi-Fi и Bluetooth для умного дома и IoT.",
  "specs": ["Wi‑Fi", "BLE 4.2", "2×240 МГц", "4 МБ Flash"],
  "tags": ["wifi", "ble"]
}
```

`id` используется в адресе страницы товара, `slug` — в именах фото, `oldPrice > price` означает скидку, `isAvailable: false` у Camera Module 3 — для проверки статуса «Нет в наличии».

## Поиск, фильтрация и сортировка

Функции в `src/utils/productUtils.js` — обычный JavaScript без React:

- `filterProducts(products, { query, category, onlyAvailable, favoriteIds })` — `filter` по названию (`toLowerCase().includes()`), категории, наличию и избранному;
- `sortProducts(products, sort)` — `sort` **копии** массива `[...products]` (цена ↑/↓, название через `localeCompare('ru')`, рейтинг);
- `paginate(items, page)` — 6 товаров на страницу через `slice`.

`CatalogPage` хранит фильтры в `useState`, а итоговый список вычисляет через `useMemo`. Любое изменение фильтра возвращает на первую страницу. Фильтры записываются в адрес (`/catalog?q=rasp&category=sbc&sort=price-asc`), поэтому ссылку на результат можно отправить, а ссылки «Все товары» и категории на главной открывают нужный набор. Счётчик «Найдено: N товаров» склоняется по числу. Если ничего не найдено — пустое состояние с кнопкой «Сбросить фильтры».

## Форма заявки

`/order`, файл `src/pages/OrderPage.jsx`, правила — `src/utils/formValidation.js`.

- Поля: имя, e-mail, телефон, товар или тема заявки (товар, «Заказ из корзины», «Консультация»), комментарий, согласие.
- Все поля **controlled**: значения в `useState`, `value` + `onChange`.
- Проверки: пустые поля, имя (буквы, пробел, дефис, от 2 символов), e-mail по шаблону, телефон `+7 (XXX) XXX-XX-XX`, тема выбрана, комментарий до 500 символов, согласие.
- Ошибки выводятся текстом под полем (`aria-invalid`, `aria-describedby`), над формой — сводка «Заявка не отправлена: N ошибок», фокус переходит на первое неверное поле. `alert()` не используется.
- Поле проверяется при уходе из него, после этого — при каждом вводе: ошибка исчезает сразу после исправления.
- Маска телефона: `89251080380` → `+7 (925) 108-03-80`.
- Черновик сохраняется в `localStorage` при каждом изменении и удаляется после отправки или кнопкой «Очистить».
- Имитация отправки: кнопка «Отправляем…», через 0,9 с — сообщение «Заявка № … подготовлена». Заявка «Заказ из корзины» очищает корзину.
- Со страницы товара кнопка «Оставить заявку» открывает `/order?product=3` с выбранным товаром.

## API/mock-слой

`src/api/productsApi.js` — единственное место, которое знает, откуда берутся данные:

```js
getProducts({ signal })               // все товары
getProductById(productId, { signal }) // один товар или null
```

- Источник по умолчанию — `public/products.json` (mock) с задержкой 400 мс, чтобы было видно скелетон.
- Хук `useProducts()` / `useProduct(id)` (`src/hooks/useProducts.js`) возвращает `{ data, loading, error, reload }`: компонент показывает скелетон, ошибку с кнопкой «Повторить загрузку» или данные. Запрос отменяется через `AbortController`, если пользователь ушёл со страницы.
- **Проверка ошибки:** добавьте к адресу `?api-error`, например `/catalog?api-error` — API-слой вернёт ошибку, появится блок «Не удалось загрузить данные». Уберите параметр и нажмите «Повторить загрузку».
- **Переход на backend:** в проекте есть учебный сервер на Go (`server/main.go`, Go 1.22+), который отдаёт тот же `products.json`:

  ```bash
  go run ./server                       # http://127.0.0.1:8080/api/products
  cp .env.example .env.local            # VITE_API_URL=http://127.0.0.1:8080/api
  npm run dev
  ```

  Компоненты при этом не меняются: API-слой берёт адрес из `import.meta.env.VITE_API_URL` и запрашивает `/products` и `/products/{productId}`. В каталоге строка «Источник данных» показывает `backend API` или `products.json (mock)`.

## Самостоятельные доработки

| Доработка | Где | Как проверить |
| --- | --- | --- |
| Полноценная корзина | `CartPage`, `ShopContext` | «В корзину» в каталоге → счётчик в шапке; в `/cart` кнопки −/+ (1–10), удаление с «Отменить», «Очистить корзину» |
| Расчёт суммы | `cartUtils.calcCart` | сумма, скидка, доставка (300 ₽, бесплатно от 5 000 ₽) и итог через `reduce`; полоса «До бесплатной доставки» |
| Промокоды | `cartUtils.checkPromo` | `ESP10` (−10%), `PINOUT500` (−500 ₽ от 3 000 ₽), неверный код — сообщение |
| localStorage | `ShopContext`, `storage.js` | корзина, избранное, промокод, тема и черновик формы сохраняются после перезагрузки |
| Избранное | `/favorites` | сердечко на карточке или странице товара, счётчик в меню |
| Пагинация | `Pagination`, `paginate` | 8 товаров → 2 страницы по 6 |
| Страница категории | `/category/:categoryId` | категории на главной, в подвале и в «хлебных крошках»; `/category/xyz` — «Категория не найдена» |
| Улучшенная форма | `OrderPage` | маска телефона, сводка ошибок, фокус, счётчик символов, черновик, имитация отправки, предвыбор товара |
| Загрузка и ошибки | `useProducts`, `StatusViews` | скелетон при загрузке, `?api-error`, «Повторить загрузку», отмена запроса |
| Backend API | `server/main.go`, `VITE_API_URL` | раздел «API/mock-слой» |
| Тёмная и светлая тема | `Header`, `index.css` | кнопка солнца/луны, выбор сохраняется |
| Адаптивность | `App.css` | 360–1440 px: сетка 2 колонки на телефоне, мобильное меню, без горизонтальной прокрутки |
| Деплой | `.github/workflows/deploy.yml` | push в `main` → сборка и публикация на GitHub Pages; `404.html` для прямых ссылок |
| Доступность | все компоненты | skip-link, `aria-current`, `aria-pressed`, подписи полей, видимый фокус |

## Проверка

| Маршрут | Ожидаемый результат |
| --- | --- |
| `/` | главная страница |
| `/catalog` | каталог, 8 товаров на 2 страницах |
| `/catalog/1` | ESP32-DevKitC V4 |
| `/catalog/999` | «Товар не найден» |
| `/order` | форма заявки |
| `/cart` | корзина |
| `/unknown-page` | страница 404 |

DevTools → Console на всех маршрутах: ошибок и предупреждений нет (проверено в Chrome, ширина 390 и 1280 px). `npm run lint` — без замечаний.
