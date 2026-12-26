import { createContext, useContext, useState } from "react";
import type { OrderReceipt } from "./orderModel";

const Context = createContext<{
  receipt: OrderReceipt | null;
  setReceipt: (receipt: OrderReceipt) => void;
} | null>(null);

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  return (
    <Context.Provider value={{ receipt, setReceipt }}>
      {children}
    </Context.Provider>
  );
}

export function useOrder() {
  const order = useContext(Context);
  if (!order) throw new Error("OrderProvider is required");
  return order;
}
