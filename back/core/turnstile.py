"""Validación centralizada de Cloudflare Turnstile.

El navegador solo recibe la site key pública. La secret key permanece en
Django y cada token se canjea contra Siteverify antes de ejecutar Djoser.
"""

from __future__ import annotations

import logging
from dataclasses import dataclass

import requests
from django.conf import settings


logger = logging.getLogger(__name__)
SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"
VERIFY_TIMEOUT = 8.0


@dataclass(frozen=True)
class TurnstileResult:
    success: bool
    error: str = ""


def _client_ip(request) -> str | None:
    """Prioriza la IP que Cloudflare certifica y conserva fallbacks locales."""

    cloudflare_ip = request.headers.get("CF-Connecting-IP")
    if cloudflare_ip:
        return cloudflare_ip

    forwarded_for = request.headers.get("X-Forwarded-For")
    if forwarded_for:
        return forwarded_for.split(",", 1)[0].strip()

    return request.META.get("REMOTE_ADDR")


def validate_turnstile(request, token: str, expected_action: str) -> TurnstileResult:
    """Valida un token de un solo uso y comprueba su acción."""

    secret_key = settings.TURNSTILE_SECRET_KEY
    if not secret_key:
        logger.error("TURNSTILE_SECRET_KEY no está configurada")
        return TurnstileResult(False, "Turnstile no está configurado en el servidor.")

    if not isinstance(token, str) or not token or len(token) > 2048:
        return TurnstileResult(False, "Completa la verificación de seguridad.")

    payload = {
        "secret": secret_key,
        "response": token,
    }
    remote_ip = _client_ip(request)
    if remote_ip:
        payload["remoteip"] = remote_ip

    try:
        response = requests.post(
            SITEVERIFY_URL,
            data=payload,
            timeout=VERIFY_TIMEOUT,
        )
        response.raise_for_status()
        result = response.json()
    except (requests.RequestException, ValueError):
        logger.exception("No fue posible validar el token de Turnstile")
        return TurnstileResult(
            False,
            "No pudimos completar la verificación de seguridad. Intenta de nuevo.",
        )

    if not result.get("success"):
        logger.warning(
            "Turnstile rechazó una solicitud: %s",
            result.get("error-codes", []),
        )
        return TurnstileResult(
            False,
            "La verificación expiró o no es válida. Intenta de nuevo.",
        )

    if result.get("action") != expected_action:
        logger.warning(
            "Acción Turnstile inesperada: esperada=%s recibida=%s",
            expected_action,
            result.get("action"),
        )
        return TurnstileResult(False, "La verificación de seguridad no corresponde a esta acción.")

    return TurnstileResult(True)
