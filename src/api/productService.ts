import type { Product } from "../models/product";
import { request } from "./products";

export const productService = {
  getAll: (signal?: AbortSignal) => request("/products", { signal }),
  add: (product: Product) =>
    request("/products", { method: "POST", body: JSON.stringify(product) }),
  remove: (id: number) => request(`/products/${id}`, { method: "DELETE" }),
};
