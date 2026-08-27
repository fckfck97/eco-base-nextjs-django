"use client";

import Link from "next/link";
import { useState } from "react";
import {
  IconArrowRight,
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandX,
  IconMail,
} from "@tabler/icons-react";
import StoreLogo from "@/components/brand/StoreLogo";
import { useAlert } from "@/context/AlertContext";
import { storeConfig } from "@/store.config";

const COLUMNS = [
  {
    title: "Comprar",
    links: [
      { name: "Todo el catálogo", href: "/shop" },
      { name: "Novedades", href: "/shop" },
      { name: "Buscar productos", href: "/search" },
      { name: "Carrito", href: "/cart" },
    ],
  },
  {
    title: "Tu cuenta",
    links: [
      { name: "Iniciar sesión", href: "/login" },
      { name: "Crear cuenta", href: "/signup" },
      { name: "Pedidos", href: "/dashboard/payments" },
      { name: "Panel", href: "/dashboard" },
    ],
  },
  {
    title: "Ayuda",
    links: [
      { name: "Recuperar contraseña", href: "/reset_password" },
      { name: "Activar cuenta", href: "/resend_activation" },
      { name: "Envíos y cambios", href: "/shop" },
    ],
  },
];

export default function Footer() {
  const { setAlert } = useAlert();
  const [email, setEmail] = useState("");

  const subscribe = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAlert("¡Gracias! Te avisaremos de las próximas novedades.", "green");
    setEmail("");
  };

  const social = [
    { name: "Instagram", href: storeConfig.social.instagram, Icon: IconBrandInstagram },
    { name: "Facebook", href: storeConfig.social.facebook, Icon: IconBrandFacebook },
    { name: "X", href: storeConfig.social.x, Icon: IconBrandX },
  ];

  return (
    <footer className="mt-auto overflow-hidden bg-ink text-[#AEB6A8]" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">Pie de página</h2>

      <div className="border-b border-white/10 bg-[#151A14]">
        <div className="section-shell grid gap-6 py-8 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:py-10">
          <div>
            <span className="eyebrow text-brand-400">La carta de la tienda</span>
            <h3 className="mt-2 text-2xl font-extrabold text-white sm:text-[28px]">
              Novedades útiles, no ruido.
            </h3>
            <p className="mt-2 max-w-lg text-[13.5px] leading-relaxed text-[#AEB6A8]">
              Selecciones, ideas para cuidar tus productos y lanzamientos con propósito.
            </p>
          </div>

          <form onSubmit={subscribe} className="flex rounded-[0.85rem] border border-white/15 bg-white/5 p-1.5 focus-within:border-brand-400/60">
            <label className="flex min-w-0 flex-1 items-center gap-2.5 px-3">
              <IconMail className="h-[18px] w-[18px] shrink-0 text-brand-400" />
              <span className="sr-only">Correo electrónico</span>
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="tu@email.com"
                className="h-11 min-w-0 flex-1 border-0 bg-transparent text-sm text-white placeholder:text-[#737D70] focus:outline-none focus:ring-0"
              />
            </label>
            <button type="submit" className="flex h-11 shrink-0 items-center gap-2 rounded-[0.65rem] bg-brand-500 px-4 text-[13px] font-bold text-brand-ink transition hover:bg-brand-400">
              Suscribirme <IconArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      <div className="section-shell py-12 lg:py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_repeat(3,minmax(0,1fr))]">
          <div className="flex flex-col items-start gap-4">
            <StoreLogo dark />
            <p className="max-w-[38ch] text-[13px] leading-relaxed">
              {storeConfig.brand.description}
            </p>
            <div className="text-[12.5px] leading-relaxed text-[#818A7D]">
              <p>{storeConfig.contact.location}</p>
              <a href={`mailto:${storeConfig.contact.email}`} className="transition hover:text-white">
                {storeConfig.contact.email}
              </a>
            </div>
            <div className="flex gap-2">
              {social.map(({ name, href, Icon }) => (
                <a key={name} href={href} aria-label={name} className="flex h-9 w-9 items-center justify-center rounded-[0.65rem] border border-white/10 bg-white/5 transition duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/10 hover:text-white">
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              ))}
            </div>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title} className="flex flex-col gap-3">
              <h3 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-white">
                {column.title}
              </h3>
              {column.links.map((link) => (
                <Link key={link.name} href={link.href} className="w-fit text-[13px] transition-colors hover:text-white">
                  {link.name}
                </Link>
              ))}
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-[12px] sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {storeConfig.brand.name}. Todos los derechos reservados.</span>
          <div className="flex gap-5">
            <span>Privacidad</span><span>Términos</span><span>Devoluciones</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
