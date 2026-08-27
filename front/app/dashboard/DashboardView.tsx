"use client";

import { useEffect } from "react";
import { Navigate } from "@/lib/router";
import SideNav from "@/components/dashboard/Sidebar";
import Link from "next/link";
import { IconCreditCard, IconPackage, IconUser } from "@tabler/icons-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

const Dashboard = () => {
  const { isAuthenticated, user } = useAuth();
  const { refresh } = useCart();

  useEffect(() => {
    // El antiguo `list_orders()` solo llenaba el store: esta vista no pinta
    // pedidos, así que aquí basta con refrescar el carrito.
    void refresh();
  }, [refresh]);

  if (!isAuthenticated) return <Navigate to="/" />;

  return (
    <SideNav title="Resumen" subtitle="Tu cuenta de un vistazo">
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <h2 className="text-base font-bold text-ink">Información personal</h2>
          <p className="mt-1 text-[13px] text-muted">
            Estos datos se usan para tus pedidos y facturas.
          </p>

          <dl className="mt-4 divide-y divide-line border-t border-line">
            <div className="grid gap-1 py-3.5 sm:grid-cols-3">
              <dt className="text-[13px] font-semibold text-muted">Nombre completo</dt>
              <dd className="text-sm text-ink sm:col-span-2">
                {user?.first_name} {user?.last_name}
              </dd>
            </div>
            <div className="grid gap-1 py-3.5 sm:grid-cols-3">
              <dt className="text-[13px] font-semibold text-muted">Correo electrónico</dt>
              <dd className="text-sm text-ink sm:col-span-2">{user?.email}</dd>
            </div>
          </dl>
        </section>

        <nav className="flex flex-col gap-3">
          {[
            {
              href: "/dashboard/profile",
              label: "Editar mi perfil",
              hint: "Foto, dirección y teléfono",
              Icon: IconUser,
            },
            {
              href: "/dashboard/payments",
              label: "Mis pedidos",
              hint: "Historial de compras",
              Icon: IconCreditCard,
            },
            {
              href: "/shop",
              label: "Seguir comprando",
              hint: "Volver al catálogo",
              Icon: IconPackage,
            },
          ].map(({ href, label, hint, Icon }) => (
            <Link
              key={href}
              href={href}
              className="card flex items-center gap-3.5 p-4 transition-colors hover:border-line-strong"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-ctl bg-brand-50 text-brand-700">
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-[13.5px] font-semibold text-ink">
                  {label}
                </span>
                <span className="block text-xs text-faint">{hint}</span>
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </SideNav>
  );
};

export default Dashboard;
