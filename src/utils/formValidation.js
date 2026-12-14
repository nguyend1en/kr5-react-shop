// Правила проверки форм. Каждая функция validate… получает значения формы
// и возвращает объект ошибок { поле: 'текст' }. Пустой объект — ошибок нет.

const NAME_PATTERN = /^[A-Za-zА-Яа-яЁё\s-]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;
const LOGIN_PATTERN = /^[A-Za-z0-9_.-]{3,20}$/;
export const COMMENT_MAX = 500;

function todayISO() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}
export const TODAY = todayISO();

const rules = {
  name: (v) => {
    const value = v.trim();
    if (!value) return 'Заполните поле «Имя»';
    if (value.length < 2) return 'Минимум 2 символа';
    if (!NAME_PATTERN.test(value)) return 'Имя может содержать только буквы, пробел и дефис';
    return '';
  },
  email: (v) => {
    if (!v.trim()) return 'Заполните поле «E-mail»';
    return EMAIL_PATTERN.test(v.trim()) ? '' : 'Введите e-mail в формате name@mail.ru';
  },
  emailOptional: (v) => (v.trim() && !EMAIL_PATTERN.test(v.trim()) ? 'Введите e-mail в формате name@mail.ru' : ''),
  phone: (v) => {
    if (!v) return 'Заполните поле «Телефон»';
    return PHONE_PATTERN.test(v) ? '' : 'Введите телефон полностью: +7 (900) 000-00-00';
  },
  phoneOptional: (v) => (v && !PHONE_PATTERN.test(v) ? 'Введите телефон полностью: +7 (900) 000-00-00' : ''),
  date: (v) => (v && v < TODAY ? 'Дата получения не может быть в прошлом' : ''),
  required: (label) => (v) => (v ? '' : `Выберите значение: «${label}»`),
  comment: (v) => (v.length > COMMENT_MAX ? `Максимум ${COMMENT_MAX} символов` : ''),
  agreement: (v) => (v ? '' : 'Подтвердите согласие, чтобы продолжить'),
  inn: (v) => (/^(\d{10}|\d{12})$/.test(v) ? '' : 'ИНН — 10 цифр для организации или 12 для ИП'),
  login: (v) => {
    if (!v.trim()) return 'Заполните поле «Логин»';
    return LOGIN_PATTERN.test(v.trim()) ? '' : 'Логин: 3–20 символов — латиница, цифры, точка, дефис, подчёркивание';
  },
  password: (v) => {
    if (!v) return 'Заполните поле «Пароль»';
    return v.length < 6 ? `Минимум 6 символов — сейчас ${v.length}` : '';
  },
  message: (v) => {
    if (!v.trim()) return 'Заполните поле «Сообщение»';
    return v.trim().length < 10 ? `Минимум 10 символов — сейчас ${v.trim().length}` : '';
  },
};

function collect(checks) {
  const errors = {};
  Object.entries(checks).forEach(([name, message]) => {
    if (message) errors[name] = message;
  });
  return errors;
}

// форма заказа (/order)
export function validateOrder(values) {
  return collect({
    name: rules.name(values.name),
    email: rules.email(values.email),
    phone: rules.phone(values.phone),
    date: rules.date(values.date),
    delivery: rules.required('Способ получения')(values.delivery),
    payment: !values.payment ? 'Выберите один из вариантов'
      : values.payment === 'cash' && values.delivery === 'locker' ? 'В постамате нельзя оплатить при получении — выберите другой способ' : '',
    inn: values.payment === 'invoice' ? rules.inn(values.inn) : '',
    comment: rules.comment(values.comment),
    agreement: rules.agreement(values.agreement),
  });
}

// «Купить в один клик» на странице товара
export function validateQuickOrder(values) {
  return collect({
    name: rules.name(values.name),
    email: rules.email(values.email),
    phone: rules.phone(values.phone),
    date: rules.date(values.date),
    topic: rules.required('Тема заявки')(values.topic),
    comment: rules.comment(values.comment),
    agreement: rules.agreement(values.agreement),
  });
}

// обратная связь (/contacts)
export function validateFeedback(values) {
  return collect({
    name: rules.name(values.name),
    email: rules.email(values.email),
    topic: rules.required('Тема')(values.topic),
    message: rules.message(values.message),
    agreement: rules.agreement(values.agreement),
  });
}

export function validateLogin(values) {
  return collect({ login: rules.login(values.login), password: rules.password(values.password) });
}

export function validateRegister(values) {
  return collect({
    name: rules.name(values.name),
    login: rules.login(values.login),
    password: rules.password(values.password),
    password2: values.password2 !== values.password || !values.password2 ? 'Пароли не совпадают' : '',
    phone: rules.phoneOptional(values.phone),
    email: rules.emailOptional(values.email),
    agreement: rules.agreement(values.agreement),
  });
}

export function validateSubscribe(values) {
  return collect({ email: rules.email(values.email) });
}

// маска телефона: 89251080380 -> +7 (925) 108-03-80
export function formatPhone(input) {
  let digits = input.replace(/\D/g, '');
  if (!digits) return '';
  if (digits[0] === '8') digits = `7${digits.slice(1)}`;
  if (digits[0] !== '7') digits = `7${digits}`;
  const rest = digits.slice(1, 11);
  let result = '+7';
  if (rest.length > 0) result += ` (${rest.slice(0, 3)}`;
  if (rest.length >= 3) result += ')';
  if (rest.length > 3) result += ` ${rest.slice(3, 6)}`;
  if (rest.length > 6) result += `-${rest.slice(6, 8)}`;
  if (rest.length > 8) result += `-${rest.slice(8, 10)}`;
  return result;
}

export function plural(count, forms) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1];
  return forms[2];
}
