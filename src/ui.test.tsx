import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { describe, expect, it, vi } from "vitest";
import { CartSummary } from "./CartSummary";
import { ProductList } from "./ProductList";
import cart from "./store/cartSlice";
import products from "./store/productsSlice";
import { ThemeProvider, useTheme } from "./theme/ThemeContext";
import { ThemeToggle } from "./theme/ThemeToggle";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => (
    <a href="/cart">{children}</a>
  ),
}));

const product = {
  id: 1,
  title: "Test bag",
  price: 10,
  description: "",
  category: "bags",
  image: "bag.png",
  rating: { rate: 5, count: 1 },
};

function renderWithStore(ui: ReactNode) {
  const store = configureStore({ reducer: { cart, products } });
  render(<Provider store={store}>{ui}</Provider>);
  return store;
}

describe("ProductList and CartSummary", () => {
  it("adds a product and updates the summary", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json([product])));
    renderWithStore(
      <>
        <ProductList />
        <CartSummary />
      </>,
    );
    const add = await screen.findByRole("button", { name: "Add" });

    fireEvent.click(add);
    expect(screen.getByText("Cart: 1 item")).toBeInTheDocument();
    expect(screen.getByText("$10.00")).toBeInTheDocument();

    fireEvent.click(add);
    expect(screen.getByText("Cart: 2 items")).toBeInTheDocument();
    expect(screen.getByText("$20.00")).toBeInTheDocument();
  });

  it("shows a loading error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 500 })),
    );
    renderWithStore(<ProductList />);
    expect(await screen.findByText("HTTP error: 500")).toBeInTheDocument();
  });
});

describe("Theme", () => {
  it("toggles the theme", () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );
    const button = screen.getByRole("button", { name: "Toggle theme" });

    fireEvent.click(button);
    expect(document.documentElement.dataset.theme).toBe("dark");
    fireEvent.click(button);
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("throws outside ThemeProvider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    function Probe() {
      useTheme();
      return null;
    }
    expect(() => render(<Probe />)).toThrow("inside ThemeProvider");
    vi.restoreAllMocks();
  });
});
