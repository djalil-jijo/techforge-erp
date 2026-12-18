"use client";

import React, {
  createContext,
  useContext,
  useSyncExternalStore,
  ReactNode,
} from "react";
import { Product } from "@/lib/shopData";

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CART_STORAGE_KEY = "techforge_cart";
const SERVER_CART: CartItem[] = [];
let cachedRaw: string | null = null;
let cachedItems: CartItem[] = SERVER_CART;
const listeners = new Set<() => void>();

function subscribeCart(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === CART_STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getCartSnapshot(): CartItem[] {
  const raw = localStorage.getItem(CART_STORAGE_KEY);
  if (raw === cachedRaw) return cachedItems;
  cachedRaw = raw;
  if (!raw) {
    cachedItems = SERVER_CART;
  } else {
    try {
      const parsed = JSON.parse(raw);
      cachedItems = Array.isArray(parsed) ? parsed : SERVER_CART;
    } catch {
      cachedItems = SERVER_CART;
    }
  }
  return cachedItems;
}

function getServerCartSnapshot(): CartItem[] {
  return SERVER_CART;
}

function writeCart(next: CartItem[]) {
  const raw = JSON.stringify(next);
  cachedRaw = raw;
  cachedItems = next;
  localStorage.setItem(CART_STORAGE_KEY, raw);
  listeners.forEach((listener) => listener());
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getServerCartSnapshot
  );

  const addToCart = (product: Product, qty = 1) => {
    const prev = getCartSnapshot();
    const existing = prev.find((i) => i.product.id === product.id);
    if (existing) {
      writeCart(
        prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(i.quantity + qty, product.stock) }
            : i
        )
      );
      return;
    }
    writeCart([...prev, { product, quantity: qty }]);
  };

  const removeFromCart = (productId: string) => {
    writeCart(getCartSnapshot().filter((i) => i.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    writeCart(
      getCartSnapshot().map((i) =>
        i.product.id === productId ? { ...i, quantity } : i
      )
    );
  };

  const clearCart = () => writeCart([]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
