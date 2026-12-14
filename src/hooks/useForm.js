import { useState } from 'react';
import { formatPhone } from '../utils/formValidation.js';

// Controlled-форма: значения в state, проверка через функцию validate(values).
// Ошибка поля показывается после ухода из поля или после попытки отправки,
// а затем обновляется на каждый ввод — исчезает сразу после исправления.
export function useForm(initialValues, validate, idPrefix) {
  const [values, setValues] = useState(initialValues);
  const [initial] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const allErrors = validate(values);
  const errors = Object.fromEntries(
    Object.entries(allErrors).filter(([name]) => submitted || touched[name]),
  );

  function handleChange(event) {
    const { name, type, checked } = event.target;
    let { value } = event.target;
    if (type === 'tel') value = formatPhone(value);
    setValues((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  }

  function handleBlur(event) {
    const { name } = event.target;
    if (name) setTouched((prev) => ({ ...prev, [name]: true }));
  }

  // попытка отправки: true — форма верна; иначе фокус на первое поле с ошибкой
  function validateAll() {
    setSubmitted(true);
    const names = Object.keys(allErrors);
    if (names.length > 0) {
      const first = document.getElementById(`${idPrefix}-${names[0]}`);
      if (first) first.focus();
      return false;
    }
    return true;
  }

  function reset(next = initial) {
    setValues(next);
    setTouched({});
    setSubmitted(false);
  }

  // атрибуты поля: значение, обработчики и доступность
  function field(name) {
    const error = errors[name];
    return {
      id: `${idPrefix}-${name}`,
      name,
      value: values[name],
      onChange: handleChange,
      onBlur: handleBlur,
      'aria-invalid': error ? 'true' : undefined,
      'aria-describedby': error ? `${idPrefix}-${name}-error` : undefined,
    };
  }

  // для флажка вместо value передаётся checked
  function checkbox(name) {
    const { value, ...rest } = field(name);
    return { ...rest, type: 'checkbox', checked: Boolean(value) };
  }

  return { checkbox, values, setValues, errors, errorCount: Object.keys(allErrors).length, submitted, handleChange, handleBlur, validateAll, reset, field };
}
