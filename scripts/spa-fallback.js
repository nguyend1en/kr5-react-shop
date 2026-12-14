// GitHub Pages не знает про маршруты React Router: при открытии /kr5-react-shop/catalog/1
// напрямую сервер ищет такой файл и отдаёт 404.html. Копия index.html под именем 404.html
// загружает приложение, и React Router сам показывает нужную страницу.
import { copyFileSync } from 'node:fs';

copyFileSync('dist/index.html', 'dist/404.html');
console.log('dist/404.html создан (SPA fallback для GitHub Pages)');
