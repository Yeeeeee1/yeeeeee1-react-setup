import { useEffect } from "react";
import { fetchProducts } from "./store/productsSlice";
import type { Product } from "./models/product";
import { useAppDispatch, useAppSelector } from "./store";

export function ProductList() {
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  if (status === "failed") return <p>{error}</p>;
  if (status !== "succeeded") return <p>Загрузка...</p>;

  return (
    <ul>
      {items.map((product: Product) => (
        <li key={product.id}>
          <img src={product.image} alt={product.title} width={80} />
          <h3>{product.title}</h3>
          <p>${product.price}</p>
        </li>
      ))}
    </ul>
  );
}
