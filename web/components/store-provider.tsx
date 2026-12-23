"use client";

import { useEffect } from "react";
import { store } from "@/lib/store";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    store.start();
  }, []);
  return <>{children}</>;
}
