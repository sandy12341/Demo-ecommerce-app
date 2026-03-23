import { useState } from 'react';
import { Link } from 'react-router-dom';
import { createOrder } from '../services/api';
import type { CartItem } from '../App';

interface CartPageProps {
  cart: CartItem[];
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
}

function CartPage({ cart, removeFromCart, clearCart }: CartPageProps) {
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placing, setPlacing] = useState(false);

  const total = cart.reduce((sum, item) => sum + item.Price * item.Quantity, 0);

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setPlacing(true);
    try {
      await createOrder(
        1, // Demo: using customer ID 1
        cart.map((item) => ({
          ProductId: item.ProductId,
          Quantity: item.Quantity,
          UnitPrice: item.Price,
        }))
      );
      setOrderPlaced(true);
      clearCart();
    } catch (err) {
      console.error('Failed to place order:', err);
      alert('Failed to place order. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  if (orderPlaced) {
    return (
      <div>
        <div className="success-message">
          Order placed successfully! Thank you for your purchase.
        </div>
        <Link to="/" className="btn btn-primary">
          Continue Shopping
        </Link>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div>
        <div className="page-header">
          <h1>Your Cart</h1>
        </div>
        <div className="empty-state">
          Your cart is empty.{' '}
          <Link to="/" style={{ color: '#0f3460' }}>
            Browse products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>Your Cart</h1>
      </div>
      <table className="cart-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Subtotal</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {cart.map((item) => (
            <tr key={item.ProductId}>
              <td>{item.Name}</td>
              <td>${item.Price.toFixed(2)}</td>
              <td>{item.Quantity}</td>
              <td>${(item.Price * item.Quantity).toFixed(2)}</td>
              <td>
                <button
                  className="btn btn-danger"
                  onClick={() => removeFromCart(item.ProductId)}
                >
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="cart-summary">
        <div className="total">Total: ${total.toFixed(2)}</div>
        <button className="btn btn-success" onClick={handlePlaceOrder} disabled={placing}>
          {placing ? 'Placing Order...' : 'Place Order'}
        </button>
      </div>
    </div>
  );
}

export default CartPage;
