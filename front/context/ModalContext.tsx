"use client";

/**
 * Modal global de la aplicación.
 *
 * Antes cada alta o edición era una ruta propia (`/add-product`,
 * `/edit-category/[id]`, …) y no existía confirmación al eliminar. Ahora hay un
 * único contenedor montado en el árbol de proveedores y cualquier pantalla lo
 * abre con `useModal()`:
 *
 *   const { openModal, confirm } = useModal();
 *
 *   openModal({
 *     title: "Editar producto",
 *     size: "lg",
 *     render: (close) => <ProductForm onDone={close} />,
 *   });
 *
 *   if (await confirm({ title: "Eliminar producto", message: "…" })) { … }
 */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { IconAlertTriangle, IconPencil } from "@tabler/icons-react";
import Modal, { type ModalSize, type ModalTone } from "@/components/ui/Modal";
import Spinner from "@/components/ui/Spinner";

interface OpenModalSpec {
  title: string;
  subtitle?: string;
  tone?: ModalTone;
  size?: ModalSize;
  icon?: React.ReactNode;
  hint?: string;
  /** Recibe `close` para que el formulario cierre al terminar. */
  render: (close: () => void) => React.ReactNode;
}

interface ConfirmSpec {
  title: string;
  message: React.ReactNode;
  subtitle?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ModalTone;
  /** Icono de la cabecera; por defecto el triángulo de aviso. */
  icon?: React.ReactNode;
  /**
   * Acción a ejecutar con el modal abierto: mientras corre, el botón muestra el
   * spinner y el modal queda bloqueado. Si lanza, el error se pinta dentro y el
   * modal no se cierra.
   */
  onConfirm?: () => Promise<void> | void;
}

interface ModalApi {
  openModal: (spec: OpenModalSpec) => void;
  closeModal: () => void;
  /** Resuelve `true` si el usuario confirmó (y `onConfirm` no falló). */
  confirm: (spec: ConfirmSpec) => Promise<boolean>;
}

const ModalContext = createContext<ModalApi | null>(null);

type State =
  | { kind: "none" }
  | { kind: "custom"; spec: OpenModalSpec }
  | { kind: "confirm"; spec: ConfirmSpec };

export function ModalProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>({ kind: "none" });
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resolveRef = useRef<((value: boolean) => void) | null>(null);

  /** Cierra con animación y libera el estado cuando termina la transición. */
  const dismiss = useCallback((result: boolean) => {
    setOpen(false);
    resolveRef.current?.(result);
    resolveRef.current = null;
    setTimeout(() => {
      setState({ kind: "none" });
      setError(null);
      setBusy(false);
    }, 180);
  }, []);

  const closeModal = useCallback(() => dismiss(false), [dismiss]);

  const openModal = useCallback((spec: OpenModalSpec) => {
    setError(null);
    setBusy(false);
    setState({ kind: "custom", spec });
    setOpen(true);
  }, []);

  const confirm = useCallback((spec: ConfirmSpec) => {
    setError(null);
    setBusy(false);
    setState({ kind: "confirm", spec });
    setOpen(true);
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
    });
  }, []);

  const runConfirm = async () => {
    if (state.kind !== "confirm") return;

    if (!state.spec.onConfirm) {
      dismiss(true);
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await state.spec.onConfirm();
      setBusy(false);
      dismiss(true);
    } catch (err) {
      setBusy(false);
      setError(err instanceof Error ? err.message : "No se pudo completar la acción");
    }
  };

  const api = useMemo<ModalApi>(
    () => ({ openModal, closeModal, confirm }),
    [openModal, closeModal, confirm]
  );

  const danger = state.kind === "confirm" && (state.spec.tone ?? "danger") === "danger";

  return (
    <ModalContext.Provider value={api}>
      {children}

      {state.kind === "custom" && (
        <Modal
          open={open}
          title={state.spec.title}
          subtitle={state.spec.subtitle}
          tone={state.spec.tone}
          size={state.spec.size}
          hint={state.spec.hint}
          icon={state.spec.icon ?? <IconPencil className="h-[18px] w-[18px]" />}
          onClose={closeModal}
        >
          {state.spec.render(closeModal)}
        </Modal>
      )}

      {state.kind === "confirm" && (
        <Modal
          open={open}
          title={state.spec.title}
          subtitle={state.spec.subtitle}
          tone={state.spec.tone ?? "danger"}
          size="sm"
          busy={busy}
          icon={state.spec.icon ?? <IconAlertTriangle className="h-[18px] w-[18px]" />}
          onClose={() => dismiss(false)}
          footer={
            <>
              <button
                type="button"
                className="btn-ghost"
                disabled={busy}
                onClick={() => dismiss(false)}
              >
                {state.spec.cancelLabel ?? "Cancelar"}
              </button>
              <button
                type="button"
                className={danger ? "btn-danger" : "btn-primary"}
                disabled={busy}
                onClick={() => void runConfirm()}
              >
                {busy && <Spinner />}
                {state.spec.confirmLabel ?? "Sí, eliminar"}
              </button>
            </>
          }
        >
          <div className="flex flex-col gap-3.5">
            <div className="text-sm leading-relaxed text-body">
              {state.spec.message}
            </div>
            {danger && (
              <p className="rounded-ctl bg-danger-soft px-3.5 py-3 text-[13px] text-danger">
                Esta acción no se puede deshacer.
              </p>
            )}
            {error && (
              <p className="rounded-ctl border border-danger-line bg-danger-soft px-3.5 py-3 text-[13px] text-danger">
                {error}
              </p>
            )}
          </div>
        </Modal>
      )}
    </ModalContext.Provider>
  );
}

export function useModal(): ModalApi {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error("useModal debe usarse dentro de <ModalProvider>");
  return ctx;
}
