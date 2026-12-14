// короткая «пульсация» кнопки после добавления в корзину (перезапуск CSS-анимации)
export function pulse(element) {
  element.classList.remove('is-added');
  void element.offsetWidth;
  element.classList.add('is-added');
}
