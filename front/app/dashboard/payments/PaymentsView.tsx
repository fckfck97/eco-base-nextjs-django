"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navigate } from "@/lib/router";
import moment from "moment";
import SideNav from "@/components/dashboard/Sidebar";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import * as ordersApi from "@/lib/api/orders";
import type { OrderSummary } from "@/lib/api/orders";

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}

/**
 * Fila del historial tal y como la pinta esta vista. `get-orders` solo devuelve
 * los campos de `OrderSummary`; el marcado heredado además lee datos del
 * producto y el paso del envío, que el backend nunca ha enviado.
 */
interface PaymentRow extends OrderSummary {
  id?: string;
  name?: string;
  description?: string;
  step?: number;
}

const DashboardPayments = () => {
  const { isAuthenticated } = useAuth();
  const { refresh } = useCart();
  const [orders, setOrders] = useState<PaymentRow[]>([]);

  useEffect(() => {
    void refresh();

    const load = async () => {
      try {
        setOrders(await ordersApi.listOrders());
      } catch {
        // Sin sesión o sin pedidos el historial se queda vacío.
      }
    };

    void load();
  }, [refresh]);

  if (!isAuthenticated) return <Navigate to="/" />;

  return (
    <SideNav>
      <main className="flex-1">
        <div className="py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
              <div className="bg-white">
                <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
                  <div className="mt-8">
                    <div className="space-y-12">
                      {orders.map((product) => (
                        <>
                          <h2 className="sr-only">Productos comprados</h2>
                          <h1 className="text-3xl font-extrabold tracking-tight text-ink">
                            Orden de Compra
                          </h1>

                          <div className="text-sm border-b border-line mt-2 pb-5 sm:flex sm:justify-between">
                            <dl className="flex">
                              <dt className="text-muted">
                                ID de Transacción: &nbsp;
                              </dt>
                              <dd className="font-medium text-ink">
                                {product.transaction_id}
                              </dd>
                              <dt>
                                <span className="sr-only">Fecha</span>
                                <span
                                  className="text-faint mx-2"
                                  aria-hidden="true"
                                >
                                  &middot;
                                </span>
                              </dt>
                              <dd className="font-medium text-ink">
                                <time dateTime={product.date_issued}>
                                  {moment(product.date_issued).fromNow()}
                                </time>
                              </dd>
                            </dl>
                            <div className="mt-4 sm:mt-0">
                              <Link
                                href={`/dashboard/payment/${product.transaction_id}`}
                                className="font-medium text-brand-700 hover:text-brand-600"
                              >
                                Ver factura
                                <span aria-hidden="true"> &rarr;</span>
                              </Link>
                            </div>
                          </div>
                          <div
                            key={product.id}
                            className="grid grid-cols-1 text-sm sm:grid-rows-1 sm:grid-cols-12 sm:gap-x-6 md:gap-x-8 lg:gap-x-8"
                          >
                            <div className="mt-6 sm:col-span-7 sm:mt-0 md:row-end-1">
                              <h3 className="text-base font-bold text-ink">
                                <Link href={`/product/${product.id}`}>
                                  {product.name}
                                </Link>
                              </h3>
                              <p className="font-medium text-ink mt-1">
                                ID de Transacción: {product.transaction_id}
                              </p>
                              <p className="text-muted mt-3">
                                {product.description}
                              </p>
                            </div>
                            <div className="sm:col-span-12 md:col-span-7">
                              <dl className="grid grid-cols-1 gap-y-8 border-b py-8 border-line sm:grid-cols-2 sm:gap-x-6 sm:py-6 md:py-10">
                                <div>
                                  <dt className="font-medium text-ink">
                                    Dirección de Entrega
                                  </dt>
                                  <dd className="mt-3 text-muted">
                                    <span className="block">
                                      {product.address_line_1}
                                    </span>
                                    {product.address_line_2 && (
                                      <span className="block">
                                        {product.address_line_2}
                                      </span>
                                    )}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="font-medium text-ink">
                                    Envío
                                  </dt>
                                  <dd className="mt-3 text-muted space-y-3">
                                    <p>$ {product.shipping_price}</p>
                                    <p>Total: $ {product.amount}</p>
                                  </dd>
                                </div>
                              </dl>
                              <p className="font-medium text-ink mt-6 md:mt-10">
                                Estado: {product.status}
                              </p>
                              <div className="mt-6">
                                <div className="bg-gray-200 rounded-full overflow-hidden">
                                  <div
                                    className="h-2 bg-brand-500 rounded-full"
                                    style={{
                                      width: `calc((${product.step} * 2 + 1) / 8 * 100%)`,
                                    }}
                                  />
                                </div>
                                <div className="hidden sm:grid grid-cols-4 font-medium text-muted mt-6">
                                  <div className="text-brand-700">
                                    Pedido realizado
                                  </div>
                                  <div
                                    className={classNames(
                                      (product.step ?? 0) > 0 ? "text-brand-700" : "",
                                      "text-center"
                                    )}
                                  >
                                    Procesando
                                  </div>
                                  <div
                                    className={classNames(
                                      (product.step ?? 0) > 1 ? "text-brand-700" : "",
                                      "text-center"
                                    )}
                                  >
                                    Enviado
                                  </div>
                                  <div
                                    className={classNames(
                                      (product.step ?? 0) > 2 ? "text-brand-700" : "",
                                      "text-right"
                                    )}
                                  >
                                    Entregado
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </SideNav>
  );
};

export default DashboardPayments;

