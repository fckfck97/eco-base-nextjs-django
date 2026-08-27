"use client";

/**
 * Marco del panel: rail oscuro a la izquierda, cabecera con título y acciones,
 * y el contenido de la página. En móvil el rail se abre como cajón.
 */

import { Fragment, useState } from "react";
import Link from "next/link";
import { Navigate } from "@/lib/router";
import {
  Dialog,
  DialogPanel,
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import {
  IconLogout,
  IconMenu2,
  IconShoppingBag,
  IconUser,
  IconX,
} from "@tabler/icons-react";
import DashboardLink from "./DashboardLink";
import { useAuth } from "@/context/AuthContext";
import { useProfile } from "@/context/ProfileContext";
import { mediaUrl } from "@/lib/http";
import StoreLogo from "@/components/brand/StoreLogo";

interface Props {
  /** Título de la cabecera; sin él la cabecera solo muestra las acciones. */
  title?: string;
  subtitle?: string;
  /** Botonera de la derecha (crear, filtros…). */
  actions?: React.ReactNode;
  children: React.ReactNode;
}

const SideNav = ({ title, subtitle, actions, children }: Props) => {
  const { user, logout } = useAuth();
  const { profile } = useProfile();
  // El backend añade `rol` al usuario aunque el tipo compartido no lo declare.
  const role = user && "rol" in user ? String(user.rol) : null;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [redirect, setRedirect] = useState(false);

  const logoutHandler = () => {
    logout();
    setRedirect(true);
  };

  if (redirect) return <Navigate to="/" />;

  const initials = `${user?.first_name?.[0] ?? ""}${user?.last_name?.[0] ?? ""}`.toUpperCase();

  const rail = (
    <div className="flex h-full flex-col gap-6 bg-ink px-3.5 py-5">
      <StoreLogo dark className="px-2" />

      <nav className="flex flex-1 flex-col gap-0.5">
        <DashboardLink role={role} onNavigate={() => setDrawerOpen(false)} />
      </nav>

      <div className="flex items-center gap-2.5 border-t border-[#262E22] pt-3.5">
        {profile?.photo ? (
          <img
            src={mediaUrl(profile.photo)}
            alt=""
            className="h-8 w-8 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#262E22] text-[12.5px] font-bold text-brand-500">
            {initials || "?"}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-white">
            {user ? `${user.first_name} ${user.last_name}` : "Cuenta"}
          </p>
          <p className="truncate text-[11.5px] text-muted">{role ?? "Invitado"}</p>
        </div>
        <button
          type="button"
          onClick={logoutHandler}
          aria-label="Cerrar sesión"
          className="flex h-8 w-8 items-center justify-center rounded-[0.5rem] text-[#9AA394] transition-colors hover:bg-[#262E22] hover:text-white"
        >
          <IconLogout className="h-[17px] w-[17px]" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="min-h-screen bg-white">
        {/* Cajón en móvil */}
        <Transition show={drawerOpen} as={Fragment}>
          <Dialog as="div" className="relative z-40 md:hidden" onClose={setDrawerOpen}>
            <TransitionChild
              as={Fragment}
              enter="transition-opacity ease-linear duration-200"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="transition-opacity ease-linear duration-150"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-ink/55" />
            </TransitionChild>

            <TransitionChild
              as={Fragment}
              enter="transition ease-in-out duration-200 transform"
              enterFrom="-translate-x-full"
              enterTo="translate-x-0"
              leave="transition ease-in-out duration-150 transform"
              leaveFrom="translate-x-0"
              leaveTo="-translate-x-full"
            >
              <DialogPanel className="fixed inset-y-0 left-0 w-[264px]">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Cerrar menú"
                  className="absolute -right-11 top-3 flex h-9 w-9 items-center justify-center rounded-ctl bg-white/10 text-white"
                >
                  <IconX className="h-5 w-5" />
                </button>
                {rail}
              </DialogPanel>
            </TransitionChild>
          </Dialog>
        </Transition>

        {/* Rail fijo en escritorio */}
        <div className="fixed inset-y-0 hidden w-[244px] md:block">{rail}</div>

        <div className="flex min-h-screen flex-col md:pl-[244px]">
          <header className="sticky top-0 z-20 flex min-h-[68px] flex-wrap items-center gap-3 border-b border-line bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir menú"
              className="btn-icon md:hidden"
            >
              <IconMenu2 className="h-[18px] w-[18px]" />
            </button>

            <div className="min-w-0">
              {title && (
                <h1 className="truncate text-[19px] font-bold text-ink">{title}</h1>
              )}
              {subtitle && (
                <p className="truncate text-[12.5px] text-muted">{subtitle}</p>
              )}
            </div>

            <div className="ml-auto flex items-center gap-2.5">
              {actions}
              <Menu as="div" className="relative">
                <MenuButton className="btn-icon" aria-label="Menú de usuario">
                  {profile?.photo ? (
                    <img
                      src={mediaUrl(profile.photo)}
                      alt=""
                      className="h-8 w-8 rounded-[0.5rem] object-cover"
                    />
                  ) : (
                    <IconUser className="h-[18px] w-[18px]" />
                  )}
                </MenuButton>
                <MenuItems className="absolute right-0 mt-2 w-52 origin-top-right overflow-hidden rounded-card border border-line bg-white py-1 shadow-pop focus:outline-none">
                  <MenuItem>
                    <Link
                      href="/shop"
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-body data-[focus]:bg-surface"
                    >
                      <IconShoppingBag className="h-[18px] w-[18px]" /> Ir a la tienda
                    </Link>
                  </MenuItem>
                  <MenuItem>
                    <Link
                      href="/dashboard/profile"
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-body data-[focus]:bg-surface"
                    >
                      <IconUser className="h-[18px] w-[18px]" /> Tu perfil
                    </Link>
                  </MenuItem>
                  <MenuItem>
                    <button
                      type="button"
                      onClick={logoutHandler}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-body data-[focus]:bg-surface"
                    >
                      <IconLogout className="h-[18px] w-[18px]" /> Cerrar sesión
                    </button>
                  </MenuItem>
                </MenuItems>
              </Menu>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6">{children}</main>
        </div>
      </div>
    </>
  );
};

export default SideNav;
