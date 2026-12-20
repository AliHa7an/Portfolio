"use client";
import { ThemeProvider } from "next-themes";
import { SoundProvider } from "./components/SoundProvider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" storageKey="alihexan-theme" enableSystem={false}>
      <SoundProvider>{children}</SoundProvider>
    </ThemeProvider>
  );
}
