// атрибуты доступности для поля с ошибкой
export function fieldA11y(id, error, hint) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return { 'aria-invalid': error ? 'true' : undefined, 'aria-describedby': describedBy };
}
