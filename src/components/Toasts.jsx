import { useEffect, useRef, useState } from 'react';

const TITLES = { success: 'Готово', info: 'К сведению', warning: 'Внимание', error: 'Ошибка' };
const ICONS = { success: '✓', info: 'i', warning: '!', error: '×' };

// Одно уведомление: закрывается само, по × или Esc; при наведении и фокусе таймер на паузе.
function Toast({ toast, onDismiss, onRemove }) {
  const duration = toast.duration || (toast.type === 'error' ? 7000 : toast.action ? 6000 : 4500);
  const [paused, setPaused] = useState(false);
  const remaining = useRef(duration);
  const startedAt = useRef(0);
  const { id, leaving, bump } = toast;

  // повтор того же уведомления (bump) — таймер заново
  useEffect(() => {
    remaining.current = duration;
  }, [bump, duration]);

  useEffect(() => {
    if (leaving || paused) return undefined;
    startedAt.current = Date.now();
    const timer = setTimeout(() => onDismiss(id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - startedAt.current;
    };
  }, [leaving, paused, bump, id, onDismiss]);

  useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(() => onRemove(id), 250);
    return () => clearTimeout(timer);
  }, [leaving, id, onRemove]);

  const className = `toast toast--${toast.type}${leaving ? ' is-leaving' : ''}${paused ? ' is-paused' : ''}${bump ? ' is-bumped' : ''}`;
  return (
    <div
      key={bump}
      className={className}
      role={toast.type === 'error' ? 'alert' : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onDismiss(id);
      }}
    >
      <span className="toast__icon" aria-hidden="true">{ICONS[toast.type]}</span>
      <div className="toast__body">
        <p className="toast__title">
          {toast.title || TITLES[toast.type]}
          {toast.count > 1 && <span className="toast__count">×{toast.count}</span>}
        </p>
        <p className="toast__text">{toast.text}</p>
        {toast.action && (
          <button className="toast__action" type="button" onClick={() => { toast.action.onClick(); onDismiss(id); }}>
            {toast.action.label}
          </button>
        )}
      </div>
      <button className="toast__close" type="button" aria-label="Закрыть уведомление" onClick={() => onDismiss(id)}>×</button>
      <span className="toast__bar" aria-hidden="true" style={{ animationDuration: `${duration}ms` }} />
    </div>
  );
}

export default function Toasts({ toasts, onDismiss, onRemove }) {
  return (
    <div className="toasts" aria-live="polite" aria-label="Уведомления">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={onDismiss} onRemove={onRemove} />
      ))}
    </div>
  );
}
