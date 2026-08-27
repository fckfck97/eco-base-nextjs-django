"use client";

/** Estado vacío estándar: icono, frase, y una sola acción. */
export default function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-card border border-dashed border-line-strong px-6 py-12 text-center">
      {icon && <span className="text-line-strong">{icon}</span>}
      <p className="font-display text-base font-bold text-ink">{title}</p>
      {description && (
        <p className="max-w-sm text-[13.5px] text-muted">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
