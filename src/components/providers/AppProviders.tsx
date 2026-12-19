"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "./AuthProvider";
import { CartProvider } from "./CartProvider";
import { CompareProvider } from "./CompareProvider";
import { ThemeProvider } from "./ThemeProvider";
import { WishlistProvider } from "./WishlistProvider";
import CartDrawer from "@/components/shared/CartDrawer";
import CompareDock from "@/components/shared/CompareDock";

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WishlistProvider>
          <CartProvider>
            <CompareProvider>
              {children}
              <CartDrawer />
              <CompareDock />
            </CompareProvider>
          </CartProvider>
        </WishlistProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
