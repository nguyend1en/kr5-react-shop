// Безопасная работа с localStorage: в приватном режиме хранилище может быть недоступно.

export function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // хранилище недоступно — данные живут до перезагрузки страницы
  }
}

export function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // нечего удалять
  }
}
