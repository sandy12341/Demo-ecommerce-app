import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProduct, type Product } from '../services/api';
import type { CartItem } from '../App';

interface ProductDetailPageProps {
  addToCart: (product: Omit<CartItem, 'Quantity'>) => void;
}

function ProductDetailPage({ addToCart }: ProductDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      getProduct(parseInt(id, 10))
        .then((res) => setProduct(res.data))
        .catch((err) => console.error('Failed to load product:', err))
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) return <div className="loading">Loading product...</div>;
  if (!product) return <div className="empty-state">Product not found.</div>;

  return (
    <div>
      <Link to="/" style={{ marginBottom: '1rem', display: 'inline-block', color: '#0f3460' }}>
        &larr; Back to Products
      </Link>
      <div className="product-detail">
        <img
          src={product.ImageUrl || 'https://placehold.co/600x400?text=No+Image'}
          alt={product.Name}
        />
        <div className="info">
          <div className="category" style={{ color: '#888', marginBottom: '0.25rem' }}>
            {product.CategoryName}
          </div>
          <h1>{product.Name}</h1>
          <div className="price">${product.Price.toFixed(2)}</div>
          <p className="description">{product.Description}</p>
          <p style={{ marginBottom: '1.5rem', color: '#555' }}>
            In stock: {product.StockQuantity}
          </p>
          <button
            className="btn btn-primary"
            onClick={() =>
              addToCart({
                ProductId: product.ProductId,
                Name: product.Name,
                Price: product.Price,
                ImageUrl: product.ImageUrl,
              })
            }
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailPage;
