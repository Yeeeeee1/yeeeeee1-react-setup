import { configureStore } from '@reduxjs/toolkit';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, expect, it, vi } from 'vitest';
import { Cart } from './Cart';
import cart from './store/cartSlice';
import products from './store/productsSlice';

const product = {
  id: 1,
  title: 'Test bag',
  price: 10,
  description: '',
  category: 'bags',
  image: 'bag.png',
  rating: { rate: 5, count: 1 },
};

function renderCart(items: { productId: number; quantity: number }[]) {
  const store = configureStore({
    reducer: { cart, products },
    preloadedState: { cart: { items } },
  });
  render(
    <Provider store={store}>
      <Cart />
    </Provider>,
  );
}

describe('Cart', () => {
  it('loads products and shows the saved cart', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([product])));
    renderCart([{ productId: 1, quantity: 2 }]);

    expect(screen.getByText('Загрузка...')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Test bag' })).toBeInTheDocument();
    expect(screen.getByText('Total: $20.00')).toBeInTheDocument();
  });

  it('shows an error instead of an empty cart', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 500 })));
    renderCart([{ productId: 1, quantity: 1 }]);

    expect(await screen.findByText('HTTP error: 500')).toBeInTheDocument();
    expect(screen.queryByText('Корзина пуста')).not.toBeInTheDocument();
  });

  it('shows the empty state', () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([])));
    renderCart([]);
    expect(screen.getByText('Корзина пуста')).toBeInTheDocument();
  });
});
