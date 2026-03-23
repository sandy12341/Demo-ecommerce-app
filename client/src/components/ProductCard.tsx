import { Link } from 'react-router-dom';
import type { Product } from '../services/api';

interface ProductCardProps {
  product: Product;
  onAddToCart: () => void;
}

function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <div className="product-card">
      <Link to={`/product/${product.ProductId}`}>
        <img
          src={product.ImageUrl || 'https://placehold.co/400x200?text=No+Image'}
          alt={product.Name}
        />
      </Link>
      <div className="card-body">
        <div className="category">{product.CategoryName}</div>
        <h3>{product.Name}</h3>
        <div className="price">${product.Price.toFixed(2)}</div>
        <div style={{ marginTop: '0.75rem' }}>
          <button className="btn btn-primary" onClick={onAddToCart}>
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
