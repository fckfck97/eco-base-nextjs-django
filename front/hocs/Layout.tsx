"use client";

/**
 * Envoltorio común de todas las páginas: navegación, alertas y pie.
 * Cada contexto se hidrata solo, así que aquí solo queda el marcado.
 */

import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/navigation/Footer";

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="fixed left-4 top-3 z-[100] -translate-y-20 rounded-ctl bg-ink px-4 py-2 text-sm font-semibold text-white transition-transform focus:translate-y-0"
      >
        Saltar al contenido
      </a>
      <Navbar />
      <main id="main-content" className="flex-1 animate-page-in">{children}</main>
      <Footer />
    </div>
  );
};

export default Layout;
