"use client";

import { usePathname } from "next/navigation";

/** Renders its children everywhere except the 3D walk, which has its own header. */
export default function OffHome({ children }: { children: React.ReactNode }) {
  return usePathname() === "/world" ? null : <>{children}</>;
}
