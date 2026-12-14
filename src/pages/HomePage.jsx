import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts.js';
import { useCartActions } from '../hooks/useCartActions.js';
import ProductList from '../components/ProductList.jsx';
import SvgIcon from '../components/SvgIcon.jsx';
import Terminal from '../components/Terminal.jsx';
import { pulse } from '../utils/pulse.js';
import { ErrorMessage, ProductSkeleton } from '../components/StatusViews.jsx';
import { formatRub, plural } from '../utils/productUtils.js';

// Готовые наборы: состав — по slug товаров из каталога, сумма считается через reduce
const KITS = [
  { label: 'Проект выходного дня', title: 'Метеостанция на ESP32', text: 'Покажет температуру, влажность и давление на экране и отправит данные в Home Assistant.', parts: ['esp32', 'bme280', 'oled'] },
  { label: 'Умный дом', title: 'Датчик климата на Pico W', text: 'Pico W с MicroPython, датчик BME280 и макетная плата — собирается без пайки.', parts: ['pico-w', 'bme280', 'starter-kit'] },
  { label: 'Для новичка', title: 'Первый шаг в Arduino', text: 'UNO R4 WiFi, стартовый набор и дисплей: 20 уроков от мигания светодиодом до веб-сервера.', parts: ['uno-r4', 'starter-kit', 'oled'] },
];

function KitCard({ kit, products }) {
  const { addKit } = useCartActions();
  const parts = kit.parts.map((slug) => products.find((product) => product.slug === slug)).filter(Boolean);
  const sum = parts.reduce((total, product) => total + product.price, 0);
  return (
    <article className="kit-card" data-reveal>
      <p className="kit-card__label">{kit.label}</p>
      <h3 className="kit-card__title">{kit.title}</h3>
      <p className="kit-card__text">{kit.text}</p>
      <ul className="kit-card__parts" aria-label="Состав набора">
        {parts.map((product) => (
          <li className="kit-card__part" key={product.id}><span>{product.title}</span><span>{formatRub(product.price)}</span></li>
        ))}
      </ul>
      <p className="kit-card__total">Итого <span className="kit-card__sum">{parts.length ? formatRub(sum) : '…'}</span></p>
      <button className="button button--primary kit-card__cart" type="button" disabled={parts.length === 0}
        onClick={(event) => { addKit(kit.title, parts); pulse(event.currentTarget); }}>Добавить набор в корзину</button>
    </article>
  );
}

// Число в первом экране «набегает» от 0 до значения (без анимации при «уменьшить движение»)
function Counter({ to, suffix, className }) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [value, setValue] = useState(reduce ? to : 0);
  useEffect(() => {
    if (reduce) return undefined;
    const start = performance.now();
    let frame = 0;
    const step = (now) => {
      const t = Math.min((now - start) / 1400, 1);
      setValue(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [to, reduce]);
  return <dd className={className}>{value.toLocaleString('ru-RU')}{suffix}</dd>;
}

const openChat = (event) => {
  event.preventDefault();
  window.dispatchEvent(new Event('chat:open'));
};

export default function HomePage() {
  const { products, loading, error, reload } = useProducts();
  const popular = [1, 2, 3, 4].map((id) => products.find((product) => product.id === id)).filter(Boolean);
  const countLabel = (category) => {
    const count = products.filter((product) => product.category === category).length;
    return `${count} ${plural(count, ['товар', 'товара', 'товаров'])}`;
  };

  return (
    <>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__content">
            <p className="hero__label">ESP32 · Arduino · Raspberry Pi</p>
            <h1 className="hero__title" id="hero-title">Компоненты, с которых начинаются <span className="hero__accent">проекты</span></h1>
            <p className="hero__text">Платы, датчики и готовые наборы для умного дома, роботов и метеостанций. Оригинальные модули, схемы подключения и техподдержка в чате.</p>
            <div className="hero__actions">
              <Link className="button button--primary" to="/catalog">Открыть каталог</Link>
              <a className="button button--secondary" href="#kits">Собрать набор</a>
            </div>
            <dl className="hero__stats">
              <div className="hero__stat"><dt className="hero__stat-label">компонентов</dt><Counter className="hero__stat-value" to={1200} suffix="+" /></div>
              <div className="hero__stat"><dt className="hero__stat-label">отправка</dt><Counter className="hero__stat-value" to={24} suffix=" ч" /></div>
              <div className="hero__stat"><dt className="hero__stat-label">гарантия</dt><Counter className="hero__stat-value" to={12} suffix=" мес." /></div>
            </dl>
          </div>
          <div className="hero__media">
            <figure className="board">
              <svg className="board__svg" viewBox="0 0 520 340" role="img" aria-labelledby="board-title">
              <title id="board-title">Схематичная плата ESP32 с бегущими по дорожкам сигналами</title>
              <defs>
                <linearGradient id="pcb" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#0f3a31"/>
                  <stop offset="1" stopColor="#0a221d"/>
                </linearGradient>
                <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="4" result="b"/>
                  <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>
              <rect x="40" y="30" width="440" height="280" rx="22" fill="#020405" opacity=".55" transform="translate(10 14)"/>
              <rect x="40" y="30" width="440" height="280" rx="22" fill="url(#pcb)" stroke="#1f6a59" strokeWidth="2"/>
              <g fill="#ffb547"><rect x="88" y="44" width="10" height="10" rx="2"/><rect x="110" y="44" width="10" height="10" rx="2"/><rect x="132" y="44" width="10" height="10" rx="2"/><rect x="154" y="44" width="10" height="10" rx="2"/><rect x="176" y="44" width="10" height="10" rx="2"/><rect x="198" y="44" width="10" height="10" rx="2"/><rect x="220" y="44" width="10" height="10" rx="2"/><rect x="242" y="44" width="10" height="10" rx="2"/><rect x="264" y="44" width="10" height="10" rx="2"/><rect x="286" y="44" width="10" height="10" rx="2"/><rect x="308" y="44" width="10" height="10" rx="2"/><rect x="330" y="44" width="10" height="10" rx="2"/><rect x="352" y="44" width="10" height="10" rx="2"/><rect x="374" y="44" width="10" height="10" rx="2"/><rect x="396" y="44" width="10" height="10" rx="2"/><rect x="88" y="286" width="10" height="10" rx="2"/><rect x="110" y="286" width="10" height="10" rx="2"/><rect x="132" y="286" width="10" height="10" rx="2"/><rect x="154" y="286" width="10" height="10" rx="2"/><rect x="176" y="286" width="10" height="10" rx="2"/><rect x="198" y="286" width="10" height="10" rx="2"/><rect x="220" y="286" width="10" height="10" rx="2"/><rect x="242" y="286" width="10" height="10" rx="2"/><rect x="264" y="286" width="10" height="10" rx="2"/><rect x="286" y="286" width="10" height="10" rx="2"/><rect x="308" y="286" width="10" height="10" rx="2"/><rect x="330" y="286" width="10" height="10" rx="2"/><rect x="352" y="286" width="10" height="10" rx="2"/><rect x="374" y="286" width="10" height="10" rx="2"/><rect x="396" y="286" width="10" height="10" rx="2"/></g>
              <g fill="none" stroke="#1d5c4e" strokeWidth="3" strokeLinecap="round"><path className="board__trace" d="M150 150 H230 L250 170 H300"/><path className="board__trace" d="M150 190 H210 L230 210 H300"/><path className="board__trace" d="M150 230 H250 L270 250 H330"/><path className="board__trace" d="M410 140 V100 H460"/><path className="board__trace" d="M410 240 V270 H360"/><path className="board__trace" d="M330 120 V70"/></g>
              <g fill="none" stroke="#3cf2c8" strokeWidth="3" strokeLinecap="round" filter="url(#glow)"><path className="board__trace-signal" d="M150 150 H230 L250 170 H300"/><path className="board__trace-signal" d="M150 190 H210 L230 210 H300"/><path className="board__trace-signal" d="M150 230 H250 L270 250 H330"/><path className="board__trace-signal" d="M410 140 V100 H460"/><path className="board__trace-signal" d="M410 240 V270 H360"/><path className="board__trace-signal" d="M330 120 V70"/></g>
              <rect x="16" y="150" width="44" height="40" rx="6" fill="#aab4c0" stroke="#6f7e8f" strokeWidth="2"/>
              <rect x="24" y="162" width="28" height="16" rx="2" fill="#1b2430"/>
              <rect x="96" y="128" width="54" height="120" rx="6" fill="#161f2a" stroke="#33445a" strokeWidth="2"/>
              <text x="123" y="194" fill="#94a3b4" fontFamily="JetBrains Mono, monospace" fontSize="11" textAnchor="middle" transform="rotate(-90 123 190)">CP2102</text>
              <rect x="300" y="96" width="150" height="170" rx="10" fill="#b8c1cc" stroke="#7d8996" strokeWidth="2"/>
              <rect x="312" y="140" width="126" height="114" rx="6" fill="#9aa5b1"/>
              <path d="M312 104h126M312 116h126M312 128h126" stroke="#ffb547" strokeWidth="4" strokeLinecap="round"/>
              <text x="375" y="190" fill="#10161e" fontFamily="JetBrains Mono, monospace" fontSize="15" fontWeight="600" textAnchor="middle">ESP32</text>
              <text x="375" y="210" fill="#2b3644" fontFamily="JetBrains Mono, monospace" fontSize="10" textAnchor="middle">WROOM-32E</text>
              <text x="375" y="240" fill="#2b3644" fontFamily="Unbounded, sans-serif" fontSize="11" fontWeight="700" textAnchor="middle" letterSpacing="2">PINOUT</text>
              <circle className="board__led" cx="190" cy="270" r="7" fill="#3cf2c8" filter="url(#glow)"/>
              <circle cx="225" cy="270" r="7" fill="#ff6b6b" opacity=".85"/>
              <rect x="180" y="80" width="34" height="22" rx="4" fill="#161f2a" stroke="#33445a"/>
              <rect x="230" y="80" width="34" height="22" rx="4" fill="#161f2a" stroke="#33445a"/>
            </svg>
              <figcaption className="visually-hidden">Иллюстрация отладочной платы ESP32</figcaption>
              <span className="board__tag board__tag--one" aria-hidden="true"><b>Wi‑Fi</b> 2,4 ГГц</span>
              <span className="board__tag board__tag--two" aria-hidden="true"><b>2×240</b> МГц</span>
            </figure>
            <Terminal />
          </div>
        </section>

        <section className="marquee" aria-label="Интерфейсы и платформы, с которыми работают наши платы">
          <ul className="marquee__track">
            <li className="marquee__item">Wi‑Fi</li>
            <li className="marquee__item">Bluetooth LE</li>
            <li className="marquee__item">I²C</li>
            <li className="marquee__item">SPI</li>
            <li className="marquee__item">UART</li>
            <li className="marquee__item">GPIO</li>
            <li className="marquee__item">PWM</li>
            <li className="marquee__item">MicroPython</li>
            <li className="marquee__item">Arduino IDE</li>
            <li className="marquee__item">ESP-IDF</li>
            <li className="marquee__item">Home Assistant</li>
            <li className="marquee__item">MQTT</li>
            <li className="marquee__item" aria-hidden="true">Wi‑Fi</li>
            <li className="marquee__item" aria-hidden="true">Bluetooth LE</li>
            <li className="marquee__item" aria-hidden="true">I²C</li>
            <li className="marquee__item" aria-hidden="true">SPI</li>
            <li className="marquee__item" aria-hidden="true">UART</li>
            <li className="marquee__item" aria-hidden="true">GPIO</li>
            <li className="marquee__item" aria-hidden="true">PWM</li>
            <li className="marquee__item" aria-hidden="true">MicroPython</li>
            <li className="marquee__item" aria-hidden="true">Arduino IDE</li>
            <li className="marquee__item" aria-hidden="true">ESP-IDF</li>
            <li className="marquee__item" aria-hidden="true">Home Assistant</li>
            <li className="marquee__item" aria-hidden="true">MQTT</li>
          </ul>
        </section>

        <section className="section" id="categories" aria-labelledby="categories-title">
          <div className="section__head" data-reveal>
            <div>
              <p className="section__eyebrow">01 / Категории</p>
              <h2 className="section__title" id="categories-title">Что ищете?</h2>
            </div>
          </div>
          <ul className="categories">
            <li className="category-card" data-reveal>
              <Link className="category-card__link" to="/category/mcu">
                <span className="category-card__icon" aria-hidden="true"><SvgIcon id="icon-chip" size={36} /></span>
                <span className="category-card__body"><span className="category-card__title">Микро&shy;контроллеры</span><span className="category-card__count">ESP32, Arduino, Pico · {countLabel('mcu')}</span></span>
              </Link>
            </li>
            <li className="category-card" data-reveal>
              <Link className="category-card__link" to="/category/sbc">
                <span className="category-card__icon" aria-hidden="true"><SvgIcon id="icon-board" size={36} /></span>
                <span className="category-card__body"><span className="category-card__title">Raspberry Pi</span><span className="category-card__count">Компьютеры и камеры · {countLabel('sbc')}</span></span>
              </Link>
            </li>
            <li className="category-card" data-reveal>
              <Link className="category-card__link" to="/category/sensors">
                <span className="category-card__icon" aria-hidden="true"><SvgIcon id="icon-sensor" size={36} /></span>
                <span className="category-card__body"><span className="category-card__title">Датчики и дисплеи</span><span className="category-card__count">I²C, SPI, OLED · {countLabel('sensors')}</span></span>
              </Link>
            </li>
            <li className="category-card" data-reveal>
              <Link className="category-card__link" to="/category/kits">
                <span className="category-card__icon" aria-hidden="true"><SvgIcon id="icon-breadboard" size={36} /></span>
                <span className="category-card__body"><span className="category-card__title">Наборы</span><span className="category-card__count">Всё для старта · {countLabel('kits')}</span></span>
              </Link>
            </li>
          </ul>
        </section>

        <section className="section" id="popular" aria-labelledby="popular-title">
          <div className="section__head" data-reveal>
            <div>
              <p className="section__eyebrow">02 / Популярное</p>
              <h2 className="section__title" id="popular-title">Берут чаще всего</h2>
            </div>
            <Link className="section__more" to="/catalog">Весь каталог</Link>
          </div>
          {loading && <ProductSkeleton count={4} />}
          {!loading && error && <ErrorMessage message={error} onRetry={reload} />}
          {!loading && !error && <ProductList products={popular} id="popular-grid" />}
        </section>

        <section className="section" id="kits" aria-labelledby="kits-title">
          <div className="section__head" data-reveal>
            <div>
              <p className="section__eyebrow">03 / Наборы</p>
              <h2 className="section__title" id="kits-title">Готовые проекты в один клик</h2>
            </div>
          </div>
          <div className="kits">
            {KITS.map((kit) => <KitCard key={kit.title} kit={kit} products={products} />)}
          </div>
        </section>

        <section className="section" id="advantages" aria-labelledby="advantages-title">
          <div className="section__head" data-reveal>
            <div>
              <p className="section__eyebrow">04 / Почему мы</p>
              <h2 className="section__title" id="advantages-title">Собираем как для себя</h2>
            </div>
          </div>
          <ul className="advantages">
            <li className="advantages__item" data-reveal>
              <span className="advantages__icon" aria-hidden="true"><SvgIcon id="icon-shield" /></span>
              <h3 className="advantages__title">Оригинальные платы</h3>
              <p className="advantages__text">Работаем с официальными дистрибьюторами Espressif, Arduino и Raspberry Pi.</p>
            </li>
            <li className="advantages__item" data-reveal>
              <span className="advantages__icon" aria-hidden="true"><SvgIcon id="icon-bolt" /></span>
              <h3 className="advantages__title">Отправка сегодня</h3>
              <p className="advantages__text">Заказ до 16:00 уходит в тот же день, по Москве — курьером за 2–4 часа.</p>
            </li>
            <li className="advantages__item" data-reveal>
              <span className="advantages__icon" aria-hidden="true"><SvgIcon id="icon-support" /></span>
              <h3 className="advantages__title">Техподдержка в чате</h3>
              <p className="advantages__text">Подскажем распиновку, драйвер и библиотеку — отвечают люди, а не бот.</p>
            </li>
            <li className="advantages__item" data-reveal>
              <span className="advantages__icon" aria-hidden="true"><SvgIcon id="icon-return" /></span>
              <h3 className="advantages__title">Гарантия 12 месяцев</h3>
              <p className="advantages__text">Заводской брак меняем без споров, возврат — в течение 14 дней.</p>
            </li>
          </ul>
        </section>

        <section className="section" aria-labelledby="order-steps-title">
          <div className="section__head" data-reveal>
            <div>
              <p className="section__eyebrow">05 / Заказ</p>
              <h2 className="section__title" id="order-steps-title">Три шага до посылки</h2>
            </div>
          </div>
          <ol className="order-steps">
            <li className="order-steps__item" data-reveal><strong className="order-steps__title">Соберите корзину</strong> в <Link to="/catalog">каталоге</Link> или добавьте готовый набор.</li>
            <li className="order-steps__item" data-reveal><strong className="order-steps__title">Оформите заказ</strong> — имя, e-mail и телефон, без обязательной регистрации.</li>
            <li className="order-steps__item" data-reveal><strong className="order-steps__title">Получите посылку</strong> курьером, в пункте выдачи или в постамате.</li>
          </ol>
        </section>

        <section className="cta-band" aria-labelledby="cta-title" data-reveal>
          <h2 className="cta-band__title" id="cta-title">Не знаете, какую плату выбрать?</h2>
          <p className="cta-band__text">Опишите идею проекта — техподдержка PINOUT подберёт плату, датчики и подскажет схему подключения.</p>
          <div className="cta-band__actions">
            <Link className="button button--primary" to="/contacts#feedback-title" onClick={openChat}>Спросить техподдержку</Link>
            <Link className="button button--secondary" to="/catalog">Смотреть каталог</Link>
          </div>
        </section>
    </>
  );
}
