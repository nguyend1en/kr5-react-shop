// Проверка формы заявки. Возвращает объект ошибок: { поле: 'текст ошибки' }.
// Пустой объект — форма заполнена верно.

const NAME_PATTERN = /^[A-Za-zА-Яа-яЁё\s-]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;
export const COMMENT_MAX = 500;

export const EMPTY_ORDER = {
  name: '',
  email: '',
  phone: '',
  topic: '',
  comment: '',
  agree: false,
};

export function validateField(name, values) {
  const value = typeof values[name] === 'string' ? values[name].trim() : values[name];
  switch (name) {
    case 'name':
      if (!value) return 'Введите имя';
      if (value.length < 2) return 'Имя — минимум 2 символа';
      if (!NAME_PATTERN.test(value)) return 'Имя может содержать только буквы, пробел и дефис';
      return '';
    case 'email':
      if (!value) return 'Введите e-mail';
      if (!EMAIL_PATTERN.test(value)) return 'Введите e-mail в формате name@mail.ru';
      return '';
    case 'phone':
      if (!value) return 'Введите телефон';
      if (!PHONE_PATTERN.test(value)) return 'Введите телефон полностью: +7 (900) 000-00-00';
      return '';
    case 'topic':
      return value ? '' : 'Выберите товар или тему заявки';
    case 'comment':
      return value.length > COMMENT_MAX ? `Не больше ${COMMENT_MAX} символов` : '';
    case 'agree':
      return value ? '' : 'Нужно согласие на обработку данных';
    default:
      return '';
  }
}

export function validateOrder(values) {
  const errors = {};
  Object.keys(EMPTY_ORDER).forEach((name) => {
    const message = validateField(name, values);
    if (message) errors[name] = message;
  });
  return errors;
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
