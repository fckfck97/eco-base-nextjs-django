"use client";

/**
 * Contenedor visual del modal global. No se usa directamente desde las
 * pantallas: se abre con `useModal()` (ver `context/ModalContext.tsx`), que es
 * lo que sustituye a las antiguas rutas /add-* y /edit-*.
 *
 * Headless UI aporta la accesibilidad (trampa de foco, Esc, bloqueo de scroll);
 * aquí solo vive el aspecto definido en el tablero "Sistema visual".
 */

import { Fragment } from "react";
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import { IconX } from "@tabler/icons-react";

export type ModalTone = "default" | "danger";
export type ModalSize = "sm" | "md" | "lg";

const SIZES: Record<ModalSize, string> = {
  sm: "max-w-[480px]",
  md: "max-w-[680px]",
  lg: "max-w-[880px]",
};

interface Props {
  open: boolean;
  title: string;
  subtitle?: string;
  tone?: ModalTone;
  size?: ModalSize;
  icon?: React.ReactNode;
  /** Texto tenue a la izquierda del pie (atajos, ayuda). */
  hint?: string;
  /** Botonera del pie. Si se omite, el pie no se pinta. */
  footer?: React.ReactNode;
  /** Con `true` el modal no se puede cerrar (guardado en curso). */
  busy?: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export default function Modal({
  open,
  title,
  subtitle,
  tone = "default",
  size = "md",
  icon,
  hint,
  footer,
  busy = false,
  onClose,
  children,
}: Props) {
  const danger = tone === "danger";

  return (
    <Transition show={open} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-50"
        onClose={() => {
          if (!busy) onClose();
        }}
      >
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-ink/55" />
        </TransitionChild>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
            <TransitionChild
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 translate-y-2 scale-[0.98]"
              enterTo="opacity-100 translate-y-0 scale-100"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 translate-y-0 scale-100"
              leaveTo="opacity-0 translate-y-2 scale-[0.98]"
            >
              <DialogPanel
                className={`flex w-full ${SIZES[size]} max-h-[85vh] flex-col overflow-hidden rounded-modal bg-white shadow-modal`}
              >
                <header className="flex items-start gap-3.5 border-b border-line px-5 py-4 sm:px-6">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-ctl ${
                      danger ? "bg-danger-soft text-danger" : "bg-brand-50 text-brand-700"
                    }`}
                  >
                    {icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <DialogTitle className="text-[17.5px] font-bold text-ink">
                      {title}
                    </DialogTitle>
                    {subtitle && (
                      <p className="mt-0.5 text-[13px] text-muted">{subtitle}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={busy}
                    aria-label="Cerrar"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.5rem] bg-surface text-body transition-colors hover:bg-line disabled:opacity-40"
                  >
                    <IconX className="h-4 w-4" />
                  </button>
                </header>

                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                  {children}
                </div>

                {footer && (
                  <footer className="flex items-center gap-3 border-t border-line bg-surface-soft px-5 py-4 sm:px-6">
                    {hint && (
                      <span className="hidden text-[12.5px] text-faint sm:block">
                        {hint}
                      </span>
                    )}
                    <div className="ml-auto flex gap-2.5">{footer}</div>
                  </footer>
                )}
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
