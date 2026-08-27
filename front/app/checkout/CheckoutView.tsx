"use client";

import Layout from "@/hocs/Layout";
import { Navigate } from "@/lib/router";
import CartItem from "@/components/cart/CartItem";
import { useEffect, useState } from "react";

import { countries } from "@/helpers/fixedCountries";
import ShippingForm from "@/components/checkout/ShippingForm";
import type { ShippingFormData } from "@/components/checkout/ShippingForm";
import { useAlert } from "@/context/AlertContext";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import * as couponsApi from "@/lib/api/coupons";
import * as paymentApi from "@/lib/api/payment";
import * as shippingApi from "@/lib/api/shipping";
import type { PaymentTotal } from "@/lib/api/payment";
import type { Coupon, Shipping } from "@/lib/types";

/** Totales a cero: es lo que dejaba el reducer cuando el cálculo fallaba. */
const EMPTY_PAYMENT_TOTAL: PaymentTotal = {
  original_price: "0.00",
  total_after_coupon: "0.00",
  total_amount: "0.00",
  total_compare_amount: "0.00",
  estimated_tax: "0.00",
  shipping_cost: "0.00",
};

const Checkout = () => {
  const { isAuthenticated, user } = useAuth();
  const { items, refresh } = useCart();
  const { setAlert } = useAlert();

  const [shipping, setShipping] = useState<Shipping[]>([]);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [paymentTotal, setPaymentTotal] =
    useState<PaymentTotal>(EMPTY_PAYMENT_TOTAL);
  // El antiguo slice `Payment` del store vive ahora en esta página: al salir
  // del checkout se descarta solo, que era todo lo que hacía `reset()`.
  const [madePayment, setMadePayment] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [formData, setFormData] = useState<ShippingFormData>({
    full_name: "",
    address_line_1: "",
    address_line_2: "",
    city: "",
    state_province_region: "",
    postal_zip_code: "",
    country_region: "Colombia",
    telephone_number: "",
    coupon_name: "",
    shipping_id: '',
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Función para aplicar el cupón
  const apply_coupon = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setCoupon(await couponsApi.checkCoupon(formData.coupon_name));
      setAlert("Cupón aplicado correctamente", "green");
    } catch {
      setCoupon(null);
      setAlert("Este cupón no existe", "red");
    }

    window.scrollTo(0, 0);
  };

  useEffect(() => {
    window.scrollTo(0, 0);

    const load = async () => {
      try {
        setShipping(await shippingApi.getShippingOptions());
      } catch {
        // Sin opciones de envío el formulario no ofrece ninguna.
      }
    };

    void load();
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        setPaymentTotal(
          await paymentApi.getPaymentTotal(
            String(formData.shipping_id),
            coupon ? coupon.name : "default"
          )
        );
      } catch {
        setPaymentTotal(EMPTY_PAYMENT_TOTAL);
      }
    };

    void load();
  }, [formData.shipping_id, coupon]);

  const [render, setRender] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    // Sustituye a get_items + get_total + get_item_total.
    void refresh();
  }, [render, refresh]);

  if (!isAuthenticated) return <Navigate to="/" />;

  // Registrar la orden en el backend (sin pasarela de pago: queda pendiente de cobro)
  const place_order = async () => {
    setPlacingOrder(true);

    try {
      const success = await paymentApi.processPayment({
        shipping_id: String(formData.shipping_id),
        coupon_name: coupon ? coupon.name : "",
        full_name: formData.full_name,
        address_line_1: formData.address_line_1,
        address_line_2: formData.address_line_2,
        city: formData.city,
        state_province_region: formData.state_province_region,
        postal_zip_code: formData.postal_zip_code,
        country_region: formData.country_region,
        telephone_number: formData.telephone_number,
      });

      setMadePayment(true);
      setAlert(success, "green");
      await refresh();
    } catch (err) {
      setMadePayment(false);
      setAlert(
        err instanceof Error ? err.message : "Error al registrar la orden",
        "red"
      );
    } finally {
      setPlacingOrder(false);
    }

    window.scrollTo(0, 0);
  };

  // Confirmación del pedido: ya no hay pasarela, se registra contra el backend.
  const renderPaymentInfo = () => {
    return (
      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => void place_order()}
          disabled={placingOrder}
          className="btn-primary btn-lg w-full"
        >
          {placingOrder ? "Procesando…" : "Confirmar pedido"}
        </button>
        <p className="text-center text-xs leading-relaxed text-faint">
          Al confirmar reservamos el stock. El cobro se coordina antes del
          despacho.
        </p>
      </div>
    );
  };

  if (madePayment) return <Navigate to="/thankyou" />;
  const buy = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validar que todos los campos requeridos estén llenos
    const {
      full_name,
      address_line_1,
      city,
      state_province_region,
      postal_zip_code,
      telephone_number,
      shipping_id,
    } = formData;

    if (
      full_name &&
      address_line_1 &&
      city &&
      state_province_region &&
      postal_zip_code &&
      telephone_number &&
      shipping_id
    ) {
      setFormSubmitted(true);
    } else {
      setAlert('Por favor, completa todos los campos requeridos.', 'red');
    }
  };

  return (
    <Layout>
      <div className="section-shell py-10 lg:py-14">
        <span className="eyebrow text-brand-700">Último paso</span>
        <h1 className="mt-2 text-[32px] font-extrabold text-ink sm:text-[38px]">Finalizar compra</h1>
        <p className="mt-1.5 text-[13.5px] text-muted">
          Sin pasarela por ahora: confirmas el pedido y lo cobramos al despachar.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
          <section aria-labelledby="cart-heading" className="lg:col-span-7">
            <h2 id="cart-heading" className="sr-only">
              Detalles de la compra
            </h2>

            <ul className="divide-y divide-line overflow-hidden rounded-card border border-line">
              {items?.map((item, index) => (
                <li key={index}>
                  <CartItem
                    item={item}
                    count={item.count}
                    render={render}
                    setRender={setRender}
                  />
                </li>
              ))}
            </ul>
          </section>

          {/* El formulario pinta el nombre del usuario: espera a tenerlo. */}
          {user && (
            <ShippingForm
              formData={formData}
              onChange={onChange}
              buy={buy}
              user={user}
              countries={countries}
              shipping={shipping}
              renderPaymentInfo={renderPaymentInfo}
              apply_coupon={apply_coupon}
              coupon={coupon}
              total_amount={paymentTotal.total_amount}
              total_after_coupon={paymentTotal.total_after_coupon}
              total_compare_amount={paymentTotal.total_compare_amount}
              estimated_tax={paymentTotal.estimated_tax}
              shipping_cost={paymentTotal.shipping_cost}
              formSubmitted={formSubmitted}
            />
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Checkout;
