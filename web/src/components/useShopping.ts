import { useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import type { CartLine } from "../../../shared/shopping";
import { shopping, type CartAction } from "../auth/client";

type ListState<T> = { values?: T[]; busy?: boolean; error?: string };

export function useShopping(account: string, onDenied: () => void) {
  const [cart, setCart] = useState<ListState<CartLine>>({});
  const [saved, setSaved] = useState<ListState<string>>({});
  const [notice, setNotice] = useState("");
  const pendingCart = useRef<AbortController | null>(null);
  const pendingSaved = useRef<AbortController | null>(null);

  async function updateCart(action?: CartAction) {
    if (pendingCart.current) return;
    const controller = new AbortController();
    const { signal } = controller;
    pendingCart.current = controller;
    setNotice("");
    setCart(previous => ({ values: previous.values, busy: true }));
    try {
      const result = await shopping("/api/cart", account, signal, action);
      if (signal.aborted) return;
      if (!result) return onDenied();
      setCart({ values: result.items });
      if (action?.method === "POST") setNotice("Đã thêm vào giỏ hàng.");
      return result.items;
    } catch (error) {
      if (signal.aborted) return;
      // Khi mất phản hồi ghi, chỉ đọc lại. Không tự gửi lại POST vì sẽ cộng thêm số lượng.
      const result = action ? await shopping("/api/cart", account, signal).catch(() => undefined) : undefined;
      if (signal.aborted) return;
      if (result === null) return onDenied();
      setCart({ values: result?.items, error: error instanceof Error && error.name === "Error" && error.message
        ? error.message : "Chưa cập nhật được giỏ hàng. Vui lòng kiểm tra lại." });
    } finally {
      if (!signal.aborted) pendingCart.current = null;
    }
  }

  async function updateSaved(productId?: string) {
    if (pendingSaved.current) return;
    const controller = new AbortController();
    const { signal } = controller;
    pendingSaved.current = controller;
    setSaved(previous => ({ values: previous.values, busy: true }));
    setNotice("");
    try {
      const result = await shopping("/api/favorites", account, signal, productId ? {
        method: saved.values?.includes(productId) ? "DELETE" : "PUT", productId,
      } : undefined);
      if (signal.aborted) return;
      if (!result) return onDenied();
      setSaved({ values: result.ids });
      return result.ids;
    } catch {
      if (!signal.aborted) setSaved({ error: "Chưa cập nhật được danh sách yêu thích." });
    } finally {
      if (!signal.aborted) pendingSaved.current = null;
    }
  }

  const load = useEffectEvent(() => {
    void updateCart();
    void updateSaved();
  });
  useLayoutEffect(() => {
    const tasks = window.setTimeout(() => load(), 0);
    return () => {
      clearTimeout(tasks);
      pendingCart.current?.abort();
      pendingSaved.current?.abort();
      pendingCart.current = pendingSaved.current = null;
    };
  }, [account]);

  return {
    cart, saved, updateCart, updateSaved, notice, setNotice,
    count: cart.values?.reduce((sum, item) => sum + item.quantity, 0),
  };
}
