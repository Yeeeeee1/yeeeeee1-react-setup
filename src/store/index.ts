import { configureStore } from '@reduxjs/toolkit';

import productsReducer from './productsSlice';
import cartReducer, { loadCartItems } from './cartSlice';
import { useDispatch, useSelector } from 'react-redux';

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
  },
  preloadedState: {
    cart: {
      items: loadCartItems(),
    },
  },
});

store.subscribe(() => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem('mini-shop-cart', JSON.stringify(store.getState().cart.items));
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
