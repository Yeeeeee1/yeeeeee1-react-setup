import { Link } from '@tanstack/react-router';
import { useAppSelector } from './store';
import { selectCartItemCount } from './store/cartSlice';

export function CartSummary() {
  const itemCount = useAppSelector(selectCartItemCount);
  const cartItems = useAppSelector((state) => state.cart.items);
  const products = useAppSelector((state) => state.products.items);

  const total = cartItems.reduce((sum, item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    return product ? sum + product.price * item.quantity : sum;
  }, 0);

  return (
    <aside className="cart-summary" aria-label="Cart summary">
      <span>
        Cart: {itemCount} {itemCount === 1 ? 'item' : 'items'}
      </span>
      <strong>${total.toFixed(2)}</strong>
      <Link to="/cart">Open cart</Link>
    </aside>
  );
}
