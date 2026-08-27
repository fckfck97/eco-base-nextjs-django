"use client";

import Spinner from "@/components/ui/Spinner";

/**
 * Envoltorio común de los formularios que viven dentro del modal global:
 * la rejilla de campos y una botonera que sangra hasta los bordes del panel
 * para leerse como el pie del modal.
 */
export default function ModalFormShell({
  onSubmit,
  submitting,
  submitLabel,
  hint,
  onCancel,
  children,
}: {
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  submitting: boolean;
  submitLabel: string;
  hint?: string;
  onCancel: () => void;
  children: React.ReactNode;
}) {
  return (
    <form onSubmit={onSubmit} className="flex flex-col">
      <div className="flex flex-col gap-4">{children}</div>

      <div className="-mx-5 -mb-5 mt-6 flex items-center gap-3 border-t border-line bg-surface-soft px-5 py-4 sm:-mx-6 sm:px-6">
        {hint && (
          <span className="hidden text-[12.5px] text-faint sm:block">{hint}</span>
        )}
        <div className="ml-auto flex gap-2.5">
          <button
            type="button"
            className="btn-ghost"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting && <Spinner />}
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
