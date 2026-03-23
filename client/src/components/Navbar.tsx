import { Link } from 'react-router-dom';

interface NavbarProps {
  cartCount: number;
}

function Navbar({ cartCount }: NavbarProps) {
  return (
    <nav className="navbar">
      <Link to="/">Demo E-Commerce</Link>
      <Link to="/cart" className="cart-link">
        Cart ({cartCount})
      </Link>
    </nav>
  );
}

export default Navbar;
