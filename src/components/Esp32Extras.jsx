// Сравнение и отзывы из КР №4 — написаны для ESP32-DevKitC, поэтому показываются только на его странице.
export default function Esp32Extras() {
  return (
    <>
        <section className="section" aria-labelledby="compare-title">
          <h2 className="section__title" id="compare-title" data-reveal>Сравнение с другими платами</h2>
          <div className="table-wrap" role="region" aria-labelledby="compare-caption" tabIndex="0">
            <table className="data-table data-table--compare data-table--cards" role="table">
              <caption className="data-table__caption" id="compare-caption">Сравнение плат с Wi‑Fi</caption>
              <thead role="rowgroup">
                <tr className="data-table__row" role="row">
                  <th className="data-table__head-cell" scope="col" role="columnheader">Параметр</th>
                  <th className="data-table__head-cell" scope="col" role="columnheader">ESP32-DevKitC</th>
                  <th className="data-table__head-cell" scope="col" role="columnheader">Pico W</th>
                  <th className="data-table__head-cell" scope="col" role="columnheader">UNO R4 WiFi</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                <tr className="data-table__row" role="row">
                  <th className="data-table__row-head" scope="row" role="rowheader">Цена</th>
                  <td className="data-table__cell" role="cell" data-label="ESP32-DevKitC">890 ₽</td>
                  <td className="data-table__cell" role="cell" data-label="Pico W">790 ₽</td>
                  <td className="data-table__cell" role="cell" data-label="UNO R4 WiFi">3 290 ₽</td>
                </tr>
                <tr className="data-table__row" role="row">
                  <th className="data-table__row-head" scope="row" role="rowheader">Процессор</th>
                  <td className="data-table__cell" role="cell" data-label="ESP32-DevKitC">Xtensa LX6, 2×240 МГц</td>
                  <td className="data-table__cell" role="cell" data-label="Pico W">RP2040, 2×133 МГц</td>
                  <td className="data-table__cell" role="cell" data-label="UNO R4 WiFi">RA4M1, 48 МГц</td>
                </tr>
                <tr className="data-table__row" role="row">
                  <th className="data-table__row-head" scope="row" role="rowheader">ОЗУ</th>
                  <td className="data-table__cell" role="cell" data-label="ESP32-DevKitC">520 КБ</td>
                  <td className="data-table__cell" role="cell" data-label="Pico W">264 КБ</td>
                  <td className="data-table__cell" role="cell" data-label="UNO R4 WiFi">32 КБ</td>
                </tr>
                <tr className="data-table__row" role="row">
                  <th className="data-table__row-head" scope="row" role="rowheader">Wi‑Fi / Bluetooth</th>
                  <td className="data-table__cell" role="cell" data-label="ESP32-DevKitC">Да / 4.2 + BLE</td>
                  <td className="data-table__cell" role="cell" data-label="Pico W">Да / BLE</td>
                  <td className="data-table__cell" role="cell" data-label="UNO R4 WiFi">Да / BLE (ESP32-S3)</td>
                </tr>
                <tr className="data-table__row" role="row">
                  <th className="data-table__row-head" scope="row" role="rowheader">Логика</th>
                  <td className="data-table__cell" role="cell" data-label="ESP32-DevKitC">3,3 В</td>
                  <td className="data-table__cell" role="cell" data-label="Pico W">3,3 В</td>
                  <td className="data-table__cell" role="cell" data-label="UNO R4 WiFi">5 В</td>
                </tr>
                <tr className="data-table__row" role="row">
                  <th className="data-table__row-head" scope="row" role="rowheader">Языки</th>
                  <td className="data-table__cell" role="cell" data-label="ESP32-DevKitC">C++, MicroPython</td>
                  <td className="data-table__cell" role="cell" data-label="Pico W">MicroPython, C/C++</td>
                  <td className="data-table__cell" role="cell" data-label="UNO R4 WiFi">Arduino (C++)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="section" aria-labelledby="reviews-title">
          <h2 className="section__title" id="reviews-title" data-reveal>Отзывы мейкеров</h2>
          <div className="reviews">
            <figure className="review-card" data-reveal>
              <blockquote className="review-card__text">Собрал метеостанцию за вечер: BME280 по I²C, данные уходят в Home Assistant по MQTT. Плата определилась сразу.</blockquote>
              <figcaption className="review-card__author">Артём, <span className="review-card__rating">оценка 5 из 5</span></figcaption>
            </figure>
            <figure className="review-card" data-reveal>
              <blockquote className="review-card__text">Хорошая пайка, модуль оригинальный WROOM-32E. Минус — широкая плата, на макетке остаётся один ряд с каждой стороны.</blockquote>
              <figcaption className="review-card__author">Ксения, <span className="review-card__rating">оценка 4 из 5</span></figcaption>
            </figure>
            <figure className="review-card" data-reveal>
              <blockquote className="review-card__text">Заказал в 14:00 — вечером уже прошивал. В чате подсказали, какой драйвер ставить на Windows.</blockquote>
              <figcaption className="review-card__author">Дмитрий, <span className="review-card__rating">оценка 5 из 5</span></figcaption>
            </figure>
          </div>
        </section>
    </>
  );
}
