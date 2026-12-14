import ProductCard from './ProductCard.jsx';

// Список карточек: key = id товара, чтобы React правильно обновлял элементы.
export default function ProductList({ products, columns = 3 }) {
  return (
    <ul className={`product-grid${columns === 4 ? ' product-grid--4' : ''}`}>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
