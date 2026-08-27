"use client";

/**
 * Composición de los contextos de la aplicación. Reemplaza al `<Provider>` de
 * Redux. El orden importa: Alert es la base (Auth y Profile emiten alertas),
 * Auth va antes que Cart, Wishlist y Profile porque estos reaccionan al estado
 * de sesión. Modal va al final: cualquier pantalla puede abrirlo y su
 * contenido necesita el resto de contextos.
 */

import { AlertProvider } from "@/context/AlertContext";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { CategoriesProvider } from "@/context/CategoriesContext";
import { ModalProvider } from "@/context/ModalContext";
import { ProfileProvider } from "@/context/ProfileContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { ToastContainer } from "react-toastify";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AlertProvider>
      <AuthProvider>
        <ProfileProvider>
          <CategoriesProvider>
            <CartProvider>
              <WishlistProvider>
                <ModalProvider>{children}</ModalProvider>
                <ToastContainer
                  position="top-right"
                  autoClose={4200}
                  hideProgressBar
                  newestOnTop
                  closeOnClick
                  pauseOnFocusLoss
                  pauseOnHover
                  theme="light"
                  limit={4}
                />
              </WishlistProvider>
            </CartProvider>
          </CategoriesProvider>
        </ProfileProvider>
      </AuthProvider>
    </AlertProvider>
  );
}
