"use client";

/**
 * Navegación del panel. Los enlaces dependen del rol que el backend añade al
 * usuario (`user`, `client`, `admin`).
 */

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconArrowBack,
  IconCategory,
  IconChartBar,
  IconChevronDown,
  IconClock,
  IconCreditCard,
  IconLayoutDashboard,
  IconPackage,
  IconSettings,
  IconUser,
  IconUsers,
} from "@tabler/icons-react";

interface Props {
  /** Rol del usuario: "user", "client" o "admin". */
  role?: string | null;
  /** Cierra el cajón lateral en móvil al navegar. */
  onNavigate?: () => void;
}

const DashboardLink = ({ role, onNavigate }: Props) => {
  const pathname = usePathname();
  const [storeOpen, setStoreOpen] = useState(
    pathname?.startsWith("/dashboard/products") ||
      pathname?.startsWith("/dashboard/categories") ||
      false
  );

  const item = (href: string, label: string, Icon: typeof IconUser) => {
    const active = pathname === href;
    return (
      <Link
        key={href}
        href={href}
        onClick={onNavigate}
        className={`flex h-10 items-center gap-3 rounded-ctl px-2.5 text-[13.5px] transition-colors ${
          active
            ? "bg-[#262E22] font-semibold text-white"
            : "font-medium text-[#9AA394] hover:bg-[#1B211A] hover:text-white"
        }`}
      >
        <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
        <span className="truncate">{label}</span>
      </Link>
    );
  };

  const userLinks = [
    item("/dashboard", "Resumen", IconLayoutDashboard),
    item("/dashboard/payments", "Histórico de pagos", IconCreditCard),
    item("/dashboard/profile", "Perfil", IconUser),
  ];

  const clientLinks = (
    <>
      {item("/dashboard/client-orders", "Pedidos", IconCreditCard)}

      <div>
        <button
          type="button"
          onClick={() => setStoreOpen((v) => !v)}
          className="flex h-10 w-full items-center gap-3 rounded-ctl px-2.5 text-[13.5px] font-medium text-[#9AA394] transition-colors hover:bg-[#1B211A] hover:text-white"
        >
          <IconSettings className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          <span className="flex-1 text-left">Tienda</span>
          <IconChevronDown
            className={`h-4 w-4 transition-transform ${storeOpen ? "rotate-180" : ""}`}
          />
        </button>
        {storeOpen && (
          <div className="mt-1 flex flex-col gap-0.5 pl-2">
            {item("/dashboard/products", "Productos", IconPackage)}
            {item("/dashboard/categories", "Categorías", IconCategory)}
          </div>
        )}
      </div>

      {item("/dashboard/shipping", "Envíos", IconClock)}
    </>
  );

  const adminLinks = [
    item("/dashboard/admin", "Panel de admin", IconChartBar),
    item("/dashboard/manage-users", "Gestión de usuarios", IconUsers),
    item("/dashboard/reports", "Reportes", IconChartBar),
  ];

  return (
    <>
      {role === "user" && userLinks}
      {role === "client" && clientLinks}
      {role === "admin" && adminLinks}
      <Link
        href="/"
        onClick={onNavigate}
        className="flex h-10 items-center gap-3 rounded-ctl px-2.5 text-[13.5px] font-medium text-[#9AA394] transition-colors hover:bg-[#1B211A] hover:text-white"
      >
        <IconArrowBack className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
        Volver a la tienda
      </Link>
    </>
  );
};

export default DashboardLink;
