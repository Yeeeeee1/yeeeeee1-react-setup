import type { Product } from "../models/product";

const BASE_URL = "https://fakestoreapi.com";

export async function request(
  path: string,
  options: RequestInit,
): Promise<Product[] | null> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`);
  }

  return response.status === 204 ? null : response.json();
}
