"use client";

import Script from "next/script";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

import { fetchTurnstileSiteKey } from "@/lib/api/turnstile";

export type TurnstileAction =
  | "login"
  | "signup"
  | "activation"
  | "resend_activation"
  | "reset_password"
  | "reset_password_confirm";

export interface TurnstileHandle {
  reset: () => void;
}

interface TurnstileWidgetProps {
  action: TurnstileAction;
  onVerify: (token: string) => void;
  onExpire?: () => void;
  className?: string;
}

interface TurnstileOptions {
  sitekey: string;
  action: string;
  theme: "light" | "dark" | "auto";
  size: "normal" | "compact" | "flexible";
  language: string;
  appearance: "always" | "execute" | "interaction-only";
  "response-field": boolean;
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
  "unsupported-callback": () => void;
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/**
 * Widget explícito para App Router. Expone `reset()` porque los tokens duran
 * cinco minutos, son de un solo uso y deben renovarse después de un error.
 *
 * La site key no está en el entorno de Next: se pide a Django, único lugar
 * donde viven las dos claves del widget.
 */
const TurnstileWidget = forwardRef<TurnstileHandle, TurnstileWidgetProps>(
  function TurnstileWidget(
    { action, onVerify, onExpire, className = "" },
    forwardedRef
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const widgetIdRef = useRef<string | null>(null);
    const onVerifyRef = useRef(onVerify);
    const onExpireRef = useRef(onExpire);
    const [scriptReady, setScriptReady] = useState(false);
    const [widgetError, setWidgetError] = useState(false);
    const [siteKey, setSiteKey] = useState("");
    const [configError, setConfigError] = useState(false);

    useEffect(() => {
      onVerifyRef.current = onVerify;
      onExpireRef.current = onExpire;
    }, [onVerify, onExpire]);

    useEffect(() => {
      if (window.turnstile) setScriptReady(true);
    }, []);

    useEffect(() => {
      let active = true;

      fetchTurnstileSiteKey()
        .then((key) => {
          if (!active) return;
          if (key) setSiteKey(key);
          else setConfigError(true);
        })
        .catch(() => {
          if (active) setConfigError(true);
        });

      return () => {
        active = false;
      };
    }, []);

    useImperativeHandle(forwardedRef, () => ({
      reset() {
        onExpireRef.current?.();
        if (widgetIdRef.current && window.turnstile) {
          window.turnstile.reset(widgetIdRef.current);
        }
      },
    }));

    useEffect(() => {
      if (!scriptReady || !siteKey || !containerRef.current || !window.turnstile) {
        return;
      }

      let active = true;
      const container = containerRef.current;

      if (active && !widgetIdRef.current) {
        widgetIdRef.current = window.turnstile.render(container, {
          sitekey: siteKey,
          action,
          theme: "light",
          size: "flexible",
          language: "es",
          appearance: "always",
          "response-field": false,
          callback: (token) => {
            setWidgetError(false);
            onVerifyRef.current(token);
          },
          "expired-callback": () => onExpireRef.current?.(),
          "error-callback": () => {
            setWidgetError(true);
            onExpireRef.current?.();
          },
          "unsupported-callback": () => {
            setWidgetError(true);
            onExpireRef.current?.();
          },
        });
      }

      return () => {
        active = false;
        if (widgetIdRef.current && window.turnstile) {
          window.turnstile.remove(widgetIdRef.current);
          widgetIdRef.current = null;
        }
      };
    }, [action, scriptReady, siteKey]);

    if (configError) {
      return (
        <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          No pudimos cargar la verificación de seguridad. Intenta más tarde.
        </p>
      );
    }

    return (
      <div className={`space-y-2 ${className}`}>
        <Script
          id="cloudflare-turnstile"
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onLoad={() => setScriptReady(true)}
          onReady={() => setScriptReady(true)}
        />
        <div
          ref={containerRef}
          className="min-h-[65px] w-full overflow-hidden rounded-xl"
          aria-label="Verificación de seguridad"
        />
        {widgetError && (
          <p className="text-xs font-medium text-red-600" role="alert">
            No pudimos cargar la verificación. Actualiza la página e intenta otra vez.
          </p>
        )}
      </div>
    );
  }
);

export default TurnstileWidget;
