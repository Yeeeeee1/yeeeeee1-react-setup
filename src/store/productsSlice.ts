import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { productService } from "../api/productService";
import type { Product, ProductsState } from "../models/product";
import type { RootState } from "./index";

export const fetchProducts = createAsyncThunk<
  Product[],
  void,
  { state: RootState }
>(
  "products/fetchAll",
  async (_, { signal }) => {
    const products = await productService.getAll(signal);
    if (!products) {
      throw new Error("Не удалось загрузить товары");
    }
    return products;
  },
  {
    condition: (_, { getState }) => {
      const { status } = (getState() as RootState).products;
      return status === "idle" || status === "failed";
    },
  },
);

const initialState: ProductsState = {
  items: [],
  status: "idle",
  error: null,
};

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Неизвестная ошибка";
      });
  },
});

export default productsSlice.reducer;
