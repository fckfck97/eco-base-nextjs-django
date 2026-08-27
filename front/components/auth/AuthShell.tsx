"use client";

import Layout from "@/hocs/Layout";
import StoreLogo from "@/components/brand/StoreLogo";

/** Marco compartido por login, registro y recuperación de contraseña. */
export default function AuthShell({
  title,
  subtitle,
  footer,
  children,
}: {
  title: string;
  subtitle?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Layout>
      <div className="mx-auto flex w-full max-w-md flex-col px-4 py-14 sm:px-0">
        <StoreLogo className="mx-auto" />

        <h1 className="mt-7 text-center text-[26px] font-extrabold text-ink">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-center text-sm text-muted">{subtitle}</p>
        )}

        <div className="glass mt-7 rounded-[1.25rem] p-6 sm:p-7">{children}</div>

        {footer && (
          <p className="mt-5 text-center text-[13px] text-muted">{footer}</p>
        )}
      </div>
    </Layout>
  );
}
