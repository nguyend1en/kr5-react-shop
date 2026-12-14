import { useCallback, useMemo, useState } from 'react';
import { AccountContext } from './contexts.js';
import { readStorage, writeStorage } from '../utils/storage.js';
import { checkPassword, hashPassword } from '../utils/password.js';

// Личный кабинет: аккаунты и заказы хранятся в localStorage (учебное демо без backend).
const USERS_KEY = 'pinout-spa-users';
const SESSION_KEY = 'pinout-spa-session';

// демо-аккаунт admin / admin123 — пароль хранится как PBKDF2-хеш
const DEMO_USER = {
  name: 'Dien',
  login: 'admin',
  email: 'admin@pinout.ru',
  phone: '+7 (900) 123-45-67',
  salt: '9b29c2c23c2ef8ebb2a72152aa01f5fb',
  hash: 'd4aa0e2b8840c227f07cfafc68208a574cba7d8da704c59b51bfb115ba935b85',
  orders: [
    { id: 10517, date: '12.11.2026', items: 'ESP32-DevKitC V4 × 2, Датчик BME280 × 2', total: 2860, payment: 'СБП', status: 'В пути' },
    { id: 10482, date: '02.11.2026', items: 'Raspberry Pi 5, 4 ГБ × 1', total: 8490, payment: 'Карта онлайн', status: 'Доставлен' },
  ],
};

function readUsers() {
  const users = readStorage(USERS_KEY, []);
  return users.some((user) => user.login === DEMO_USER.login) ? users : [DEMO_USER, ...users];
}

const normalize = (login) => login.trim().toLowerCase();

export function AccountProvider({ children }) {
  const [users, setUsers] = useState(readUsers);
  const [session, setSession] = useState(() => readStorage(SESSION_KEY, null));

  const saveUsers = useCallback((next) => {
    setUsers(next);
    writeStorage(USERS_KEY, next);
  }, []);

  const startSession = useCallback((login) => {
    setSession(login);
    writeStorage(SESSION_KEY, login);
  }, []);

  // вход: true — успешно
  const login = useCallback(async (loginValue, password) => {
    const user = users.find((item) => item.login === normalize(loginValue));
    if (!user || !(await checkPassword(user, password))) return false;
    startSession(user.login);
    return true;
  }, [users, startSession]);

  // регистрация: '' — успешно, иначе текст ошибки
  const register = useCallback(async (data) => {
    const loginValue = normalize(data.login);
    if (users.some((item) => item.login === loginValue)) return `Логин «${loginValue}» уже занят`;
    const user = {
      name: data.name.trim(),
      login: loginValue,
      email: data.email.trim().toLowerCase(),
      phone: data.phone,
      ...(await hashPassword(data.password)),
      orders: [],
    };
    saveUsers([...users, user]);
    startSession(loginValue);
    return '';
  }, [users, saveUsers, startSession]);

  const logout = useCallback(() => {
    setSession(null);
    writeStorage(SESSION_KEY, null);
  }, []);

  // новый заказ попадает в историю вошедшего пользователя
  const addOrder = useCallback((order) => {
    if (!session) return false;
    saveUsers(users.map((user) => (user.login === session ? { ...user, orders: [order, ...user.orders] } : user)));
    return true;
  }, [session, users, saveUsers]);

  const user = users.find((item) => item.login === session) || null;
  const value = useMemo(() => ({ user, login, register, logout, addOrder }), [user, login, register, logout, addOrder]);
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}
