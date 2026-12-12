import type { Metadata } from "next";
import type { ReactNode } from "react";

// The login page is a client component, so its metadata lives here. Never indexed.
export const metadata: Metadata = { title: "Sign in | GrowVera", robots: { index: false, follow: false } };

export default function AdminLoginLayout({ children }: { children: ReactNode }) {
  return children;
}
