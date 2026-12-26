import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from './index';

export interface CartItem {
  productId: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: [],
};

export function loadCartItems(): CartItem[] {
  if (typeof window === 'undefined') return [];

  const stored = window.localStorage.getItem('mini-shop-cart');
  if (!stored) return [];

  try {
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item): item is CartItem => {
      if (typeof item !== 'object' || item === null) return false;
      const candidate = item as Partial<CartItem>;
      return (
        typeof candidate.productId === 'number' &&
        typeof candidate.quantity === 'number' &&
        candidate.quantity > 0
      );
    });
  } catch {
    return [];
  }
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<number>) {
      const existing = state.items.find((item) => item.productId === action.payload);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({ productId: action.payload, quantity: 1 });
      }
    },
    removeFromCart(state, action: PayloadAction<number>) {
      state.items = state.items.filter((item) => item.productId !== action.payload);
    },
    setCartQuantity(state, action: PayloadAction<{ productId: number; quantity: number }>) {
      const existing = state.items.find((item) => item.productId === action.payload.productId);
      if (!existing) return;

      if (action.payload.quantity <= 0) {
        state.items = state.items.filter((item) => item.productId !== action.payload.productId);
      } else {
        existing.quantity = action.payload.quantity;
      }
    },
  },
});

export const { addToCart, removeFromCart, setCartQuantity } = cartSlice.actions;

export const selectCartItems = (state: RootState) => state.cart.items;
export const selectCartItemCount = (state: RootState) =>
  state.cart.items.reduce((total, item) => total + item.quantity, 0);

export default cartSlice.reducer;
