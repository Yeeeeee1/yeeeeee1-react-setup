import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import cartReducer, {
  addToCart,
  removeFromCart,
  selectCartItemCount,
  selectCartItems,
  setCartQuantity,
} from './store/cartSlice';
import productsReducer from './store/productsSlice';
import type { Product } from './models/product';

const testProduct: Product = {
  id: 1,
  title: 'Apple iPhone 15',
  price: 799,
  description: 'Apple iPhone 15 with 128GB storage.',
  category: 'smartphones',
  image: 'https://example.com/iphone-15.jpg',
  rating: {
    rate: 4.8,
    count: 1200,
  },
};

const createTestStore = () =>
  configureStore({
    reducer: {
      cart: cartReducer,
      products: productsReducer,
    },
    preloadedState: {
      products: {
        items: [testProduct],
        status: 'succeeded' as const,
        error: null,
      },
      cart: {
        items: [],
      },
    },
  });

describe('store', () => {
  it('should have the correct initial state', () => {
    const store = createTestStore();
    const state = store.getState();

    expect(state.products.items).toEqual([testProduct]);
    expect(state.products.status).toBe('succeeded');
    expect(state.cart.items).toEqual([]);
  });

  it('should add a product to the cart', () => {
    const store = createTestStore();

    store.dispatch(addToCart(testProduct.id));

    expect(selectCartItems(store.getState())).toEqual([
      {
        productId: testProduct.id,
        quantity: 1,
      },
    ]);
  });

  it('should increase quantity when adding the same product again', () => {
    const store = createTestStore();

    store.dispatch(addToCart(testProduct.id));
    store.dispatch(addToCart(testProduct.id));

    expect(selectCartItems(store.getState())).toEqual([
      {
        productId: testProduct.id,
        quantity: 2,
      },
    ]);

    expect(selectCartItemCount(store.getState())).toBe(2);
  });

  it('should remove a product from the cart', () => {
    const store = createTestStore();

    store.dispatch(addToCart(testProduct.id));
    store.dispatch(removeFromCart(testProduct.id));

    expect(selectCartItems(store.getState())).toEqual([]);
  });

  it('should update product quantity', () => {
    const store = createTestStore();

    store.dispatch(addToCart(testProduct.id));
    store.dispatch(
      setCartQuantity({
        productId: testProduct.id,
        quantity: 5,
      }),
    );

    expect(selectCartItems(store.getState())).toEqual([
      {
        productId: testProduct.id,
        quantity: 5,
      },
    ]);
  });

  it('should remove product when quantity is zero', () => {
    const store = createTestStore();

    store.dispatch(addToCart(testProduct.id));
    store.dispatch(
      setCartQuantity({
        productId: testProduct.id,
        quantity: 0,
      }),
    );

    expect(selectCartItems(store.getState())).toEqual([]);
  });
});
