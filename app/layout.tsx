import OffHome from "./components/OffHome";
import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import { LazyExtras } from "./components/Lazy";

const title = "Ali Hassan | Full Stack Developer & AI Engineer";

export const metadata: Metadata = {
  metadataBase: new URL("https://alihexan.com"),
  title,
  description:
    "Hire Ali Hassan for full stack web apps, mobile development, AI agents, chatbots and workflow automation. Explore his 3D studio or book a $5 call.",
  authors: [{ name: "Ali Hassan", url: "https://github.com/AliHa7an" }],
  creator: "Ali Hassan",
  icons: {
    icon: [
      { url: "/favicon-avatar-64.png", type: "image/png", sizes: "64x64" },
    ],
    apple: "/apple-icon-avatar-180.png",
  },
  openGraph: {
    title,
    description:
      "Production web, mobile and AI systems. React, Next.js, NestJS, Python, AI agents and voice assistants.",
    type: "website",
    images: [{ url: "/studio/arrival.webp", width: 936, height: 900, alt: "Ali Hassan" }],
  },
  twitter: {
    card: "summary",
    title,
    description:
      "Production web, mobile and AI systems. React, Next.js, NestJS, Python, AI agents.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body className="min-h-full bg-bg text-fg font-sans">
        <Providers>
          <OffHome>
            <Navbar />
          </OffHome>
          <main>{children}</main>
          <OffHome>
            <Footer />
          </OffHome>
          <OffHome><WhatsAppButton /></OffHome>
          <LazyExtras />
        </Providers>
      </body>
    </html>
  );
}
