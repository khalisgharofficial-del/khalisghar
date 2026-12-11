"use client";

import { createContext, useContext } from "react";
import { products as fallback } from "@/lib/data";

const ProductsContext = createContext(fallback);

export function ProductsProvider({ products, children }) {
  return <ProductsContext.Provider value={products}>{children}</ProductsContext.Provider>;
}

export const useProducts = () => useContext(ProductsContext);
