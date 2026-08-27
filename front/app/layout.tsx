import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Public_Sans } from "next/font/google";
import "./globals.css";
import "react-toastify/dist/ReactToastify.css";
import Providers from "./providers";
import { storeConfig } from "@/store.config";

/** Titulares e importes. */
const display = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

/** Texto corrido y formularios. */
const body = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: storeConfig.brand.name,
    template: `%s | ${storeConfig.brand.name}`,
  },
  description:
    storeConfig.brand.description,
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
    apple: "/logo192.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#101410",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${display.variable} ${body.variable}`}>
      <body
        className="font-sans"
        style={{
          "--brand-50": storeConfig.theme.brand50,
          "--brand-100": storeConfig.theme.brand100,
          "--brand-300": storeConfig.theme.brand300,
          "--brand-400": storeConfig.theme.brand400,
          "--brand-500": storeConfig.theme.brand500,
          "--brand-600": storeConfig.theme.brand600,
          "--brand-700": storeConfig.theme.brand700,
          "--brand-ink": storeConfig.theme.brandInk,
        } as React.CSSProperties}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
