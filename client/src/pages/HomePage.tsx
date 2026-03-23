import { useEffect, useState } from 'react';
import { getProducts, type Product } from '../services/api';
import ProductCard from '../components/ProductCard';
import type { CartItem } from '../App';

interface HomePageProps {
  addToCart: (product: Omit<CartItem, 'Quantity'>) => void;
}

function HomePage({ addToCart }: HomePageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProducts()
      .then((res) => setProducts(res.data))
      .catch((err) => console.error('Failed to load products:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading products...</div>;

  if (products.length === 0)
    return <div className="empty-state">No products found.</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Products</h1>
      </div>
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard
            key={product.ProductId}
            product={product}
            onAddToCart={() =>
              addToCart({
                ProductId: product.ProductId,
                Name: product.Name,
                Price: product.Price,
                ImageUrl: product.ImageUrl,
              })
            }
          />
        ))}
      </div>
    </div>
  );
}

export default HomePage;
