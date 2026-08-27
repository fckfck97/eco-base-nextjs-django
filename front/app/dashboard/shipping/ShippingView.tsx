"use client";

/** Opciones de envío del panel; altas, ediciones y borrados en el modal global. */

import { useCallback, useEffect, useState } from "react";
import { Navigate } from "@/lib/router";
import { IconPencil, IconPlus, IconTrash, IconTruck } from "@tabler/icons-react";
import SideNav from "@/components/dashboard/Sidebar";
import ShippingOptionForm from "@/components/dashboard/forms/ShippingOptionForm";
import SetPagination from "@/components/pagination/SetPagination";
import EmptyState from "@/components/ui/EmptyState";
import { useAlert } from "@/context/AlertContext";
import { useAuth } from "@/context/AuthContext";
import { useModal } from "@/context/ModalContext";
import * as shippingApi from "@/lib/api/shipping";
import type { Shipping } from "@/lib/types";

export default function ShippingView() {
  const { isAuthenticated } = useAuth();
  const { setAlert } = useAlert();
  const { openModal, confirm } = useModal();

  const [options, setOptions] = useState<Shipping[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadList = useCallback(async () => {
    try {
      const data = await shippingApi.getShippingList();
      setOptions(data.results);
      setCount(data.count);
    } catch {
      // Sin listado la tabla se queda vacía.
    } finally {
      setLoading(false);
    }
  }, []);

  /** `SetPagination` llama a esta función al cambiar de página. */
  const loadPage = async (p: number) => {
    try {
      const data = await shippingApi.getShippingListPage(p);
      setOptions(data.results);
      setCount(data.count);
    } catch {
      // Se conserva la página que ya estaba en pantalla.
    }
  };

  useEffect(() => {
    if (isAuthenticated) void loadList();
  }, [isAuthenticated, loadList]);

  const openForm = (shipping?: Shipping) => {
    openModal({
      title: shipping ? "Editar opción de envío" : "Nueva opción de envío",
      subtitle: "Se ofrece en el checkout junto al resto de opciones",
      icon: shipping ? (
        <IconPencil className="h-[18px] w-[18px]" />
      ) : (
        <IconPlus className="h-[18px] w-[18px]" />
      ),
      render: (close) => (
        <ShippingOptionForm
          shipping={shipping}
          onCancel={close}
          onSaved={() => {
            close();
            void loadList();
          }}
        />
      ),
    });
  };

  const askDelete = async (shipping: Shipping) => {
    await confirm({
      title: "Eliminar opción de envío",
      subtitle: "Dejará de ofrecerse en el checkout",
      message: (
        <>
          Se eliminará <strong className="text-ink">{shipping.name}</strong>. Los
          pedidos ya realizados conservan el envío con el que se cerraron.
        </>
      ),
      onConfirm: async () => {
        setAlert(await shippingApi.deleteShipping(shipping.id), "green");
        await loadList();
      },
    });
  };

  if (!isAuthenticated) return <Navigate to="/" />;

  return (
    <SideNav
      title="Envíos"
      subtitle={`${count} opciones disponibles`}
      actions={
        <button type="button" className="btn-primary btn-sm" onClick={() => openForm()}>
          <IconPlus className="h-4 w-4" />
          Nueva opción
        </button>
      }
    >
      {options.length === 0 && !loading ? (
        <EmptyState
          icon={<IconTruck className="h-10 w-10" />}
          title="No hay opciones de envío"
          description="Sin al menos una opción el checkout no puede calcular el total."
          action={
            <button type="button" className="btn-primary" onClick={() => openForm()}>
              <IconPlus className="h-4 w-4" />
              Nueva opción
            </button>
          }
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {options.map((shipping) => (
              <div key={shipping.id} className="card flex items-center gap-4 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-ctl bg-brand-50 text-brand-700">
                  <IconTruck className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold text-ink">
                    {shipping.name}
                  </p>
                  <p className="text-[12.5px] text-muted">{shipping.time_to_delivery}</p>
                </div>
                <span className="font-display text-base font-bold text-ink">
                  ${parseFloat(shipping.price).toFixed(2)}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    className="btn-icon"
                    aria-label={`Editar ${shipping.name}`}
                    onClick={() => openForm(shipping)}
                  >
                    <IconPencil className="h-[15px] w-[15px]" />
                  </button>
                  <button
                    type="button"
                    className="btn-icon-danger"
                    aria-label={`Eliminar ${shipping.name}`}
                    onClick={() => void askDelete(shipping)}
                  >
                    <IconTrash className="h-[15px] w-[15px]" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <SetPagination list_page={loadPage} count={count} type="medium" />
        </>
      )}
    </SideNav>
  );
}
