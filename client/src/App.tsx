import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import { useState } from 'react';

export interface CartItem {
  ProductId: number;
  Name: string;
  Price: number;
  Quantity: number;
  ImageUrl: string;
}

function App() {
  const [cart, setCart] = useState<CartItem[]>([]);

  const addToCart = (product: Omit<CartItem, 'Quantity'>) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.ProductId === product.ProductId);
      if (existing) {
        return prev.map((item) =>
          item.ProductId === product.ProductId
            ? { ...item, Quantity: item.Quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, Quantity: 1 }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.ProductId !== productId));
  };

  const clearCart = () => setCart([]);

  return (
    <div className="app">
      <Navbar cartCount={cart.reduce((sum, item) => sum + item.Quantity, 0)} />
      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage addToCart={addToCart} />} />
          <Route path="/product/:id" element={<ProductDetailPage addToCart={addToCart} />} />
          <Route
            path="/cart"
            element={
              <CartPage cart={cart} removeFromCart={removeFromCart} clearCart={clearCart} />
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
