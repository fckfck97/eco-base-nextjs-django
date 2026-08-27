import type { Metadata } from "next";
import Dashboard from "./DashboardView";

export const metadata: Metadata = {
  title: "Panel",
  description: "Panel de control de tu cuenta.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Dashboard />;
}
