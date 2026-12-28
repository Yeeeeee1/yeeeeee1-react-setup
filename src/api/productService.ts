import { request } from './products';

export const productService = {
  getAll: (signal?: AbortSignal) => request('/products', { signal }),
};
