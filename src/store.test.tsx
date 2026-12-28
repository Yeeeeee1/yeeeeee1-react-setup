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

const testInitialState = () => {
  it('should have the correct initial state', () => {
    const store = createTestStore();
    const state = store.getState();

    expect(state.products.items).toEqual([testProduct]);
    expect(state.products.status).toBe('succeeded');
    expect(state.cart.items).toEqual([]);
  });
};

const testAddProduct = () => {
  it('should add a product', () => {
    const store = createTestStore();

    store.dispatch(addToCart(testProduct.id));

    expect(selectCartItems(store.getState())).toEqual([{ productId: testProduct.id, quantity: 1 }]);
  });
};

const testIncreaseQuantity = () => {
  it('should increase quantity', () => {
    const store = createTestStore();

    store.dispatch(addToCart(testProduct.id));
    store.dispatch(addToCart(testProduct.id));

    expect(selectCartItemCount(store.getState())).toBe(2);
  });
};

const testRemoveProduct = () => {
  it('should remove a product', () => {
    const store = createTestStore();

    store.dispatch(addToCart(testProduct.id));
    store.dispatch(removeFromCart(testProduct.id));

    expect(selectCartItems(store.getState())).toEqual([]);
  });
};

const testUpdateQuantity = () => {
  it('should update quantity', () => {
    const store = createTestStore();

    store.dispatch(addToCart(testProduct.id));
    store.dispatch(
      setCartQuantity({
        productId: testProduct.id,
        quantity: 5,
      }),
    );

    expect(selectCartItems(store.getState())[0].quantity).toBe(5);
  });
};

const testRemoveProductWithZeroQuantity = () => {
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
};

describe('store', () => {
  describe('initial state', testInitialState);

  describe('cart', () => {
    testAddProduct();
    testIncreaseQuantity();
    testRemoveProduct();
    testUpdateQuantity();
    testRemoveProductWithZeroQuantity();
  });
});
