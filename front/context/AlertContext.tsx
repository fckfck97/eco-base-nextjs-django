"use client";

/** Todos los avisos de la aplicación salen por un único toaster global. */
import { createContext, useCallback, useContext, useMemo } from "react";
import { toast } from "react-toastify";
import type { Alert } from "@/lib/types";

interface AlertValue {
  alerts: Alert[];
  setAlert: (msg: string, alertType: string, timeout?: number) => void;
  removeAlert: (id: string) => void;
}

const AlertContext = createContext<AlertValue | null>(null);

function normalizedTone(alertType: string) {
  const tone = alertType.toLowerCase();
  if (["green", "success", "ok"].includes(tone)) return "success";
  if (["red", "error", "danger"].includes(tone)) return "error";
  if (["yellow", "warning", "warn"].includes(tone)) return "warning";
  return "info";
}

export function AlertProvider({ children }: { children: React.ReactNode }) {
  const removeAlert = useCallback((id: string) => toast.dismiss(id), []);

  const setAlert = useCallback(
    (msg: string, alertType: string, timeout = 4200) => {
      const options = { autoClose: timeout };
      switch (normalizedTone(alertType)) {
        case "success":
          toast.success(msg, options);
          break;
        case "error":
          toast.error(msg, options);
          break;
        case "warning":
          toast.warning(msg, options);
          break;
        default:
          toast.info(msg, options);
      }
    },
    []
  );

  const value = useMemo(
    () => ({ alerts: [], setAlert, removeAlert }),
    [setAlert, removeAlert]
  );

  return <AlertContext.Provider value={value}>{children}</AlertContext.Provider>;
}

export function useAlert(): AlertValue {
  const ctx = useContext(AlertContext);
  if (!ctx) throw new Error("useAlert debe usarse dentro de <AlertProvider>");
  return ctx;
}
