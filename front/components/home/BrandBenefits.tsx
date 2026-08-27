import {
  IconHeartHandshake,
  IconPackage,
  IconRefresh,
  IconTruckDelivery,
} from "@tabler/icons-react";
import { storeConfig } from "@/store.config";

const BENEFITS = [
  {
    Icon: IconTruckDelivery,
    title: "Entrega clara",
    description: `Gratis desde ${storeConfig.commerce.currencySymbol}${storeConfig.commerce.freeShippingFrom}`,
  },
  {
    Icon: IconPackage,
    title: "Empaque consciente",
    description: "Menos plástico, más cuidado",
  },
  {
    Icon: IconRefresh,
    title: "Cambios simples",
    description: `${storeConfig.commerce.returnsDays} días para decidir`,
  },
  {
    Icon: IconHeartHandshake,
    title: "Compra acompañada",
    description: "Estamos para ayudarte",
  },
];

export default function BrandBenefits() {
  return (
    <section className="border-y border-line/70 bg-white/70">
      <div className="section-shell grid grid-cols-2 divide-x divide-y divide-line/70 md:grid-cols-4 md:divide-y-0">
        {BENEFITS.map(({ Icon, title, description }, index) => (
          <div key={title} className={`flex items-center gap-3 px-3 py-5 sm:px-5 lg:py-6 ${index === 2 ? "md:border-l-0" : ""}`}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[0.75rem] bg-brand-50 text-brand-700">
              <Icon className="h-5 w-5" stroke={1.7} />
            </span>
            <span className="min-w-0">
              <strong className="block text-[12.5px] font-bold text-ink sm:text-[13px]">{title}</strong>
              <span className="mt-0.5 block text-[11px] text-muted sm:text-[12px]">{description}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
