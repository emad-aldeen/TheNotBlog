"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "./store";
import { hydrateAuth } from "./slices/authSlice";

export default function StoreProvider({ children }) {
  useEffect(() => {
    try {
      const persisted = localStorage.getItem("auth");
      if (!persisted) {
        return;
      }

      const parsed = JSON.parse(persisted);
      store.dispatch(hydrateAuth(parsed));
    } catch (_error) {
      localStorage.removeItem("auth");
    }
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
