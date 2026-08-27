"use client";

import { Fragment, useEffect, useState } from "react";
import {
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
  Popover,
  PopoverButton,
  PopoverPanel,
  Transition,
} from "@headlessui/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconPackage,
  IconMenu2,
  IconShieldCheck,
  IconShoppingCart,
  IconTruckDelivery,
  IconUser,
  IconX,
} from "@tabler/icons-react";
import { useNavigate } from "@/lib/router";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useCategories } from "@/context/CategoriesContext";
import { useProfile } from "@/context/ProfileContext";
import { mediaUrl } from "@/lib/http";
import SearchBox from "./SearchBox";
import StoreLogo from "@/components/brand/StoreLogo";
import { storeConfig } from "@/store.config";

interface SearchFormData {
  /** `0` para todas las categorías o el UUID de la elegida. */
  category_id: string | number;
  search: string;
}

function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const { categories } = useCategories();
  const { totalItems } = useCart();
  const { profile } = useProfile();
  const pathname = usePathname();
  const navigate = useNavigate();
  const [redirect, setRedirect] = useState(false);
  const [formData, setFormData] = useState<SearchFormData>({
    category_id: 0,
    search: "",
  });
  const { category_id, search } = formData;

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  // La búsqueda la resuelve la página /search leyendo los parámetros de la URL.
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigate(`/search?search=${search}&category=${category_id}`);
  };

  const logoutHandler = () => {
    logout();
    setRedirect(true);
  };

  useEffect(() => {
    if (redirect) navigate("/");
  }, [redirect, navigate]);

  const cartButton = (
    <Link
      href="/cart"
      className="group relative inline-flex h-11 items-center gap-2 rounded-[0.75rem] border border-line bg-white px-3.5 text-ink transition duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-sm"
      aria-label={`Carrito, ${totalItems} artículos`}
    >
      <IconShoppingCart className="h-[19px] w-[19px] transition-transform group-hover:-rotate-6" />
      <span className="text-[13.5px] font-bold">{totalItems}</span>
    </Link>
  );

  const authLinks = (
    <Menu as="div" className="relative">
      <MenuButton
        className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-ctl border border-line bg-white text-body transition-colors hover:bg-surface"
        aria-label="Menú de cuenta"
      >
        {profile?.photo ? (
          <img
            src={mediaUrl(profile.photo)}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <IconUser className="h-[19px] w-[19px]" />
        )}
      </MenuButton>

      <MenuItems className="absolute right-0 z-40 mt-2 w-52 origin-top-right overflow-hidden rounded-card border border-line bg-white py-1 shadow-pop focus:outline-none">
        <MenuItem>
          <Link
            href="/dashboard"
            className="block px-4 py-2.5 text-sm text-body data-[focus]:bg-surface"
          >
            Mi panel
          </Link>
        </MenuItem>
        <MenuItem>
          <Link
            href="/dashboard/payments"
            className="block px-4 py-2.5 text-sm text-body data-[focus]:bg-surface"
          >
            Mis pedidos
          </Link>
        </MenuItem>
        <MenuItem>
          <button
            type="button"
            onClick={logoutHandler}
            className="block w-full px-4 py-2.5 text-left text-sm text-danger data-[focus]:bg-danger-soft"
          >
            Cerrar sesión
          </button>
        </MenuItem>
      </MenuItems>
    </Menu>
  );

  const guestLinks = (
    <Fragment>
      <Link href="/login" className="btn-ghost hidden lg:inline-flex">
        Ingresar
      </Link>
      <Link href="/signup" className="btn-dark">
        Regístrate
      </Link>
    </Fragment>
  );

  return (
    <>
      <div className="overflow-hidden bg-ink text-[#E7EBE3]">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-center gap-6 px-4 text-[11.5px] font-medium tracking-[0.01em] sm:text-[12.5px]">
          <span className="flex items-center gap-2">
            <IconTruckDelivery className="h-4 w-4 text-brand-400" />
            {storeConfig.commerce.announcement}
          </span>
          <span className="hidden items-center gap-2 md:flex">
            <IconShieldCheck className="h-4 w-4 text-brand-400" /> Compra segura
          </span>
          <span className="hidden items-center gap-2 lg:flex">
            <IconPackage className="h-4 w-4 text-brand-400" /> Cambios por {storeConfig.commerce.returnsDays} días
          </span>
        </div>
      </div>

      {/* En Headless UI v2 el Popover gestiona por su cuenta si está abierto. */}
      <Popover className="sticky top-0 z-40 border-b border-line/80 bg-white/90 shadow-[0_1px_0_rgba(16,20,16,0.02)] backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
          <StoreLogo />

          <div className="hidden max-w-lg flex-1 md:block">
            <SearchBox
              search={search}
              onChange={onChange}
              onSubmit={onSubmit}
              categories={categories}
            />
          </div>

          <nav className="hidden items-center gap-1 text-sm font-semibold text-body lg:flex">
            <Link href="/shop" className={`rounded-full px-4 py-2 transition-colors ${pathname === "/shop" ? "bg-brand-50 text-brand-700" : "hover:bg-surface hover:text-ink"}`}>
              Catálogo
            </Link>
            <Link href="/search" className={`rounded-full px-4 py-2 transition-colors ${pathname === "/search" ? "bg-brand-50 text-brand-700" : "hover:bg-surface hover:text-ink"}`}>
              Buscar
            </Link>
          </nav>

          <div className="ml-auto flex items-center gap-2.5">
            <div className="md:hidden">{cartButton}</div>
            <div className="hidden md:flex md:items-center md:gap-2.5">
              {cartButton}
              {isAuthenticated ? authLinks : guestLinks}
            </div>
            <PopoverButton className="btn-ghost h-11 w-11 px-0 md:hidden" aria-label="Abrir menú">
              <IconMenu2 className="h-5 w-5" />
            </PopoverButton>
          </div>
        </div>

        <Transition
          as={Fragment}
          enter="duration-200 ease-out"
          enterFrom="opacity-0 -translate-y-2"
          enterTo="opacity-100 translate-y-0"
          leave="duration-150 ease-in"
          leaveFrom="opacity-100 translate-y-0"
          leaveTo="opacity-0 -translate-y-2"
        >
          <PopoverPanel
            focus
            className="absolute inset-x-0 top-0 z-50 origin-top border-b border-line bg-white p-4 shadow-pop md:hidden"
          >
            <div className="flex items-center justify-between">
              <StoreLogo />
              <PopoverButton className="btn-ghost h-10 w-10 px-0" aria-label="Cerrar menú">
                <IconX className="h-5 w-5" />
              </PopoverButton>
            </div>

            <div className="mt-4">
              <SearchBox
                search={search}
                onChange={onChange}
                onSubmit={onSubmit}
                categories={categories}
              />
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <Link href="/shop" className="btn-ghost w-full">
                Ver catálogo
              </Link>
              {isAuthenticated ? (
                <>
                  <Link href="/dashboard" className="btn-ghost w-full">
                    Mi panel
                  </Link>
                  <button type="button" onClick={logoutHandler} className="btn-danger w-full">
                    Cerrar sesión
                  </button>
                </>
              ) : (
                <>
                  <Link href="/signup" className="btn-primary w-full">
                    Regístrate
                  </Link>
                  <Link href="/login" className="btn-ghost w-full">
                    Ingresar
                  </Link>
                </>
              )}
            </div>
          </PopoverPanel>
        </Transition>
      </Popover>
    </>
  );
}

export default Navbar;
