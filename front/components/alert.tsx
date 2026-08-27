"use client";

import { Transition } from "@headlessui/react";
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconCheck,
  IconX,
} from "@tabler/icons-react";
import { useAlert } from "@/context/AlertContext";

/**
 * Estilos por tipo de aviso.
 *
 * Antes las clases se construían interpolando (`bg-${alertType}-50`), algo que
 * Tailwind no puede detectar al compilar: los avisos salían sin color. Aquí las
 * clases son literales y el tipo se normaliza, así que "green"/"success" o
 * "red"/"error"/"danger" pintan igual.
 */
const TONES = {
  success: {
    box: "border-l-4 border-brand-500 bg-brand-50",
    text: "text-brand-700",
    icon: <IconCheck className="h-5 w-5 text-brand-700" />,
  },
  error: {
    box: "border-l-4 border-danger bg-danger-soft",
    text: "text-danger",
    icon: <IconAlertCircle className="h-5 w-5 text-danger" />,
  },
  warning: {
    box: "border-l-4 border-warn bg-warn-soft",
    text: "text-warn",
    icon: <IconAlertTriangle className="h-5 w-5 text-warn" />,
  },
  info: {
    box: "border-l-4 border-line-strong bg-surface",
    text: "text-body",
    icon: <IconAlertCircle className="h-5 w-5 text-muted" />,
  },
} as const;

function toneFor(alertType: string) {
  const key = alertType.toLowerCase();
  if (["green", "success", "ok"].includes(key)) return TONES.success;
  if (["red", "error", "danger"].includes(key)) return TONES.error;
  if (["yellow", "warning", "warn"].includes(key)) return TONES.warning;
  return TONES.info;
}

function Alerts() {
  const { alerts, removeAlert } = useAlert();

  return (
    <div className="fixed right-4 top-4 z-[60] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-3">
      {alerts.map((alert) => {
        const tone = toneFor(alert.alertType);
        return (
          <Transition
            key={alert.id}
            as="div"
            show
            appear
            enter="transition ease-out duration-200"
            enterFrom="opacity-0 translate-y-2"
            enterTo="opacity-100 translate-y-0"
            leave="transition ease-in duration-150"
            leaveFrom="opacity-100 translate-y-0"
            leaveTo="opacity-0 translate-y-2"
          >
            <div
              role="status"
              className={`flex items-start gap-3 rounded-card p-3.5 shadow-pop ${tone.box}`}
            >
              <span className="shrink-0">{tone.icon}</span>
              <p className={`flex-1 text-[13.5px] font-medium ${tone.text}`}>
                {alert.msg}
              </p>
              <button
                type="button"
                onClick={() => removeAlert(alert.id)}
                aria-label="Cerrar aviso"
                className="shrink-0 rounded-[0.4rem] p-0.5 text-body/60 transition-colors hover:bg-white/60 hover:text-ink"
              >
                <IconX className="h-4 w-4" />
              </button>
            </div>
          </Transition>
        );
      })}
    </div>
  );
}

export default Alerts;
