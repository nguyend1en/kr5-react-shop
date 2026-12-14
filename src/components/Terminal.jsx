import { useEffect, useState } from 'react';

// «Монитор порта» на главной: строки печатаются по одной букве.
// При «уменьшить движение» текст виден сразу.
const LINES = [
  { text: '> pinout --connect /dev/ttyUSB0' },
  { text: 'Подключено: ESP32-DevKitC · 115200 бод' },
  { text: 'Wi‑Fi: ', ok: 'OK · 192.168.1.42' },
  { text: 'BME280: 23,4 °C · 41 % · 1013 гПа' },
];
const fullText = (line) => line.text + (line.ok || '');

export default function Terminal() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // [номер строки, сколько букв напечатано в ней]
  const [pos, setPos] = useState(reduce ? [LINES.length, 0] : [0, 0]);
  const [lineIndex, charIndex] = pos;

  useEffect(() => {
    if (lineIndex >= LINES.length) return undefined;
    const length = fullText(LINES[lineIndex]).length;
    const delay = lineIndex === 0 && charIndex === 0 ? 700 : charIndex >= length ? 350 : 28;
    const timer = setTimeout(() => {
      setPos(charIndex >= length ? [lineIndex + 1, 0] : [lineIndex, charIndex + 1]);
    }, delay);
    return () => clearTimeout(timer);
  }, [lineIndex, charIndex]);

  return (
    <div className="terminal" aria-hidden="true">
      <p className="terminal__head">Serial Monitor · 115200</p>
      {LINES.map((line, index) => {
        if (index > lineIndex) return <span className="terminal__line" key={line.text} />;
        if (index < lineIndex) {
          return (
            <span className="terminal__line" key={line.text}>
              {line.text}{line.ok && <span className="terminal__ok">{line.ok}</span>}
              {index === LINES.length - 1 && <span className="terminal__cursor" />}
            </span>
          );
        }
        return (
          <span className="terminal__line" key={line.text}>
            {fullText(line).slice(0, charIndex)}<span className="terminal__cursor" />
          </span>
        );
      })}
    </div>
  );
}
