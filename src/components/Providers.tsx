"use client";

import { StoreProvider } from "@/lib/store";
import { MarieProvider } from "@/lib/marie/MarieProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <MarieProvider>{children}</MarieProvider>
    </StoreProvider>
  );
}
