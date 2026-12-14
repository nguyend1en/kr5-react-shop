import ProductCard from './ProductCard.jsx';

// Сетка карточек; key = id товара, чтобы React правильно обновлял элементы.
export default function ProductList({ products, id }) {
  return (
    <div className="products-grid" id={id}>
      {products.map((product) => <ProductCard key={product.id} product={product} />)}
    </div>
  );
}
