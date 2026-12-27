import {
  createContext,
  useContext,
  useReducer,
  useState,
  useEffect,
  useCallback,
} from "react";
import { activeSeedProducts, products as staticProducts } from "../../data/products";
import type { Product } from "../../data/products";
import { listStoreProductsFn } from "../../server/catalog";
import { cartKey, cartReducer, restoreCart, cartSubtotal } from "./model";
import type { CartAction, CartLine } from "./model";
import { Toast } from "../../components/ui/Toast";

const NOTE_KEY = "redline-note-v1";

export type AppliedDiscount = {
  code: string;
  label: string;
  discountAmount: number;
};

type CartContextValue = {
  catalog: readonly Product[];
  lookupProduct: (id: string) => Product | undefined;
  lines: CartLine[];
  dispatch: React.Dispatch<CartAction>;
  ready: boolean;
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (value: boolean) => void;
  add: (line: CartLine) => void;
  note: string;
  setNote: (note: string) => void;
  discount: AppliedDiscount | null;
  setDiscount: (discount: AppliedDiscount | null) => void;
  clear: () => void;
};

const Context = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [catalog, setCatalog] = useState<readonly Product[]>(activeSeedProducts);
  const [lines, dispatch] = useReducer(cartReducer, []);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState({ text: "", id: 0 });
  const [note, setNote] = useState("");
  const [discount, setDiscount] = useState<AppliedDiscount | null>(null);

  const dismiss = useCallback(
    () => setMessage((previous) => ({ ...previous, text: "" })),
    [],
  );

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      let liveCatalog: readonly Product[] = activeSeedProducts;
      try {
        const fetched = await listStoreProductsFn();
        if (active && fetched.length) {
          liveCatalog = fetched;
          setCatalog(fetched);
        }
      } catch {
        /* Fallback to static catalog cleanly */
      }
      if (!active) return;
      try {
        dispatch({
          type: "restore",
          lines: restoreCart(localStorage.getItem(cartKey), liveCatalog),
          catalog: liveCatalog,
        });
        const savedNote = localStorage.getItem(NOTE_KEY);
        if (typeof savedNote === "string") {
          setNote(savedNote.slice(0, 500));
        }
      } catch {
        /* Session-only bag remains usable */
      }
      setReady(true);
    };
    void hydrate();

    const update = (event: StorageEvent) => {
      if (event.key === cartKey) {
        dispatch({
          type: "restore",
          lines: restoreCart(event.newValue, catalog),
          catalog,
        });
      } else if (event.key === NOTE_KEY) {
        setNote((event.newValue ?? "").slice(0, 500));
      }
    };
    window.addEventListener("storage", update);
    return () => {
      active = false;
      window.removeEventListener("storage", update);
    };
  }, []);

  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem(cartKey, JSON.stringify(lines));
      } catch {
        /* Storage may be full or blocked */
      }
    }
  }, [lines, ready]);

  useEffect(() => {
    if (ready) {
      try {
        if (note) {
          localStorage.setItem(NOTE_KEY, note.slice(0, 500));
        } else {
          localStorage.removeItem(NOTE_KEY);
        }
      } catch {
        /* Storage may be full or blocked */
      }
    }
  }, [note, ready]);

  const lookupProduct = useCallback(
    (id: string) =>
      catalog.find((p) => p.id === id) ??
      staticProducts.find((p) => p.id === id),
    [catalog],
  );

  const add = (line: CartLine) => {
    dispatch({ type: "add", line, catalog });
    setMessage((previous) => ({
      text: "Added to your bag.",
      id: previous.id + 1,
    }));
  };

  const clear = () => {
    dispatch({ type: "clear" });
    setNote("");
    setDiscount(null);
    dismiss();
  };

  const subtotal = cartSubtotal(lines, catalog);

  return (
    <Context.Provider
      value={{
        catalog,
        lookupProduct,
        lines,
        dispatch,
        ready,
        count: lines.reduce((n, l) => n + l.qty, 0),
        subtotal,
        open,
        setOpen,
        add,
        note,
        setNote,
        discount,
        setDiscount,
        clear,
      }}
    >
      {children}
      <Toast
        key={message.id}
        message={message.text}
        onClose={dismiss}
        onView={() => {
          dismiss();
          setOpen(true);
        }}
      />
    </Context.Provider>
  );
}

export function useCart() {
  const cart = useContext(Context);
  if (!cart) throw new Error("CartProvider is required");
  return cart;
}
