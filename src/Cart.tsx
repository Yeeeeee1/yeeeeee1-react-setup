import { useAppDispatch, useAppSelector } from './store';
import { removeFromCart, setCartQuantity } from './store/cartSlice';
import type { Product } from './models/product';

interface CartRowProps {
  product: Product;
  quantity: number;
}

function CartRow({ product, quantity }: CartRowProps) {
  const dispatch = useAppDispatch();

  return (
    <li>
      <img src={product.image} alt={product.title} width={80} />
      <h2>{product.title}</h2>
      <p>${product.price}</p>
      <label>
        Quantity
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={(event) =>
            dispatch(
              setCartQuantity({
                productId: product.id,
                quantity: Number(event.target.value),
              }),
            )
          }
        />
      </label>
      <button type="button" onClick={() => dispatch(removeFromCart(product.id))}>
        Remove
      </button>
    </li>
  );
}

export function Cart() {
  const cartItems = useAppSelector((state) => state.cart.items);
  const products = useAppSelector((state) => state.products.items);

  const cartRows = cartItems.flatMap((item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    return product ? [{ item, product }] : [];
  });

  const total = cartRows.reduce((sum, row) => sum + row.product.price * row.item.quantity, 0);

  if (cartRows.length === 0) {
    return (
      <main>
        <h1>Cart</h1>
        <p>Корзина пуста</p>
      </main>
    );
  }

  return (
    <main>
      <h1>Cart</h1>
      <ul>
        {cartRows.map(({ item, product }) => (
          <CartRow key={product.id} product={product} quantity={item.quantity} />
        ))}
      </ul>
      <p>Total: ${total.toFixed(2)}</p>
    </main>
  );
}
