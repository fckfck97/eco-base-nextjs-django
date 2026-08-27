"use client";

import { Navigate } from "@/lib/router";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  PDFDownloadLink,
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import SideNav from "@/components/dashboard/Sidebar";
import { useAuth } from "@/context/AuthContext";
import * as ordersApi from "@/lib/api/orders";
import type { OrderDetail } from "@/lib/api/orders";

const styles = StyleSheet.create({
  page: { padding: 30 },
  section: { marginBottom: 20 },
  heading: { fontSize: 18, marginBottom: 10, fontWeight: "bold" },
  text: { fontSize: 12, marginBottom: 5 },
  table: { width: "100%", borderWidth: 1, marginBottom: 20 },
  tableRow: { flexDirection: "row" },
  tableCol: { flex: 1, borderWidth: 1, padding: 5 },
  tableCell: { fontSize: 10 },
});

const PDFInvoice = ({ order }: { order: OrderDetail }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.section}>
        <Text style={styles.heading}>Factura</Text>
        <Text style={styles.text}>
          ID de Transacción: {order.transaction_id}
        </Text>
        <Text style={styles.text}>
          Fecha de Emisión:{" "}
          {new Date(order.date_issued).toLocaleDateString("es-ES", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.heading}>Detalles del Cliente</Text>
        <Text style={styles.text}>Nombre: {order.full_name}</Text>
        <Text style={styles.text}>Teléfono: {order.telephone_number}</Text>
        <Text style={styles.text}>
          Dirección: {order.address_line_1}{" "}
          {order.address_line_2 && `, ${order.address_line_2}`}
        </Text>
        <Text style={styles.text}>
          Ciudad: {order.city}, {order.state_province_region},{" "}
          {order.country_region}
        </Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.heading}>Productos</Text>
        <View style={styles.table}>
          <View style={[styles.tableRow, { backgroundColor: "#f2f2f2" }]}>
            <Text style={[styles.tableCol, styles.tableCell]}>Producto</Text>
            <Text style={[styles.tableCol, styles.tableCell]}>Cantidad</Text>
            <Text style={[styles.tableCol, styles.tableCell]}>
              Precio Unitario
            </Text>
            <Text style={[styles.tableCol, styles.tableCell]}>Total</Text>
          </View>
          {order.order_items.map((producto, index) => (
            <View key={index} style={styles.tableRow}>
              <Text style={[styles.tableCol, styles.tableCell]}>
                {producto.name}
              </Text>
              <Text style={[styles.tableCol, styles.tableCell]}>
                {producto.count}
              </Text>
              <Text style={[styles.tableCol, styles.tableCell]}>
                ${Number(producto.price).toFixed(2)}
              </Text>
              <Text style={[styles.tableCol, styles.tableCell]}>
                ${(producto.count * Number(producto.price)).toFixed(2)}
              </Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.text}>
          Costo de Envío: ${Number(order.shipping_price).toFixed(2)}
        </Text>
        <Text style={styles.text}>
          Total Factura: ${Number(order.amount).toFixed(2)}
        </Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.text}>
          Gracias por su compra. Si tiene alguna consulta, por favor contáctenos.
        </Text>
      </View>
    </Page>
  </Document>
);

const DashboardPaymentDetail = () => {
  const { isAuthenticated } = useAuth();
  const params = useParams<{ transaction_id: string }>();
  const transaction_id = params.transaction_id;
  const [order, setOrder] = useState<OrderDetail | null>(null);

  useEffect(() => {
    if (!transaction_id) return;

    const load = async () => {
      try {
        setOrder(await ordersApi.getOrderDetail(transaction_id));
      } catch {
        // Sin detalle la vista se queda en el estado de carga.
      }
    };

    void load();
  }, [transaction_id]);

  if (!isAuthenticated) return <Navigate to="/" />;

  // Manejar la espera de datos del pedido
  if (!order) {
    return (
      <SideNav>
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-4">Cargando detalles...</h1>
        </div>
      </SideNav>
    );
  }

  return (
    <SideNav>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Factura</h1>
        <div className="bg-white p-6 rounded shadow-md">
          <div className="mb-6">
            <h2 className="text-lg font-semibold">Detalles de la Transacción</h2>
            <p>ID de Transacción: {order.transaction_id}</p>
            <p>
              Fecha de Emisión:{" "}
              {new Date(order.date_issued).toLocaleDateString("es-ES", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
          <div className="mb-6">
            <h2 className="text-lg font-semibold">Detalles del Cliente</h2>
            <p>Nombre: {order.full_name}</p>
            <p>Teléfono: {order.telephone_number}</p>
            <p>
              Dirección: {order.address_line_1}{" "}
              {order.address_line_2 && `, ${order.address_line_2}`}
            </p>
            <p>
              Ciudad: {order.city}, {order.state_province_region},{" "}
              {order.country_region}
            </p>
          </div>
          <div className="mb-6">
            <h2 className="text-lg font-semibold">Productos</h2>
            <table className="table-auto w-full border-collapse border border-line">
              <thead>
                <tr className="bg-surface">
                  <th className="border border-line px-4 py-2 text-left">
                    Producto
                  </th>
                  <th className="border border-line px-4 py-2 text-right">
                    Cantidad
                  </th>
                  <th className="border border-line px-4 py-2 text-right">
                    Precio Unitario
                  </th>
                  <th className="border border-line px-4 py-2 text-right">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {order.order_items.map((producto, index) => (
                  <tr key={index}>
                    <td className="border border-line px-4 py-2">
                      {producto.name}
                    </td>
                    <td className="border border-line px-4 py-2 text-right">
                      {producto.count}
                    </td>
                    <td className="border border-line px-4 py-2 text-right">
                      ${Number(producto.price).toFixed(2)}
                    </td>
                    <td className="border border-line px-4 py-2 text-right">
                      ${(producto.count * Number(producto.price)).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 text-right">
            <p>Costo de Envío: ${Number(order.shipping_price).toFixed(2)}</p>
            <p className="text-lg font-bold">
              Total: ${Number(order.amount).toFixed(2)}
            </p>
          </div>
        </div>
        <div className="mt-6">
          <PDFDownloadLink
            document={<PDFInvoice order={order} />}
            fileName={`Factura_${order.transaction_id}.pdf`}
            className="bg-brand-500 text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            {({ loading }) =>
              loading ? "Generando PDF..." : "Descargar PDF"
            }
          </PDFDownloadLink>
        </div>
      </div>
    </SideNav>
  );
};

export default DashboardPaymentDetail;
