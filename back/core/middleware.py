"""Middleware de seguridad específico del proyecto."""

from __future__ import annotations

import json

from django.conf import settings
from django.http import JsonResponse

from .turnstile import validate_turnstile


class TurnstileAuthMiddleware:
    """Protege los endpoints públicos sensibles de Djoser y SimpleJWT."""

    PROTECTED_POST_ACTIONS = {
        "/auth/jwt/create/": "login",
        "/auth/users/": "signup",
        "/auth/users/activation/": "activation",
        "/auth/users/resend_activation/": "resend_activation",
        "/auth/users/reset_password/": "reset_password",
        "/auth/users/reset_password_confirm/": "reset_password_confirm",
    }

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # La secret key es el único interruptor: sin ella no hay verificación.
        if not settings.TURNSTILE_SECRET_KEY:
            return self.get_response(request)

        expected_action = self._expected_action(request)
        if not expected_action:
            return self.get_response(request)

        token = self._token_from_request(request)
        validation = validate_turnstile(request, token, expected_action)
        if not validation.success:
            return JsonResponse(
                {"turnstile_token": [validation.error]},
                status=400,
            )

        return self.get_response(request)

    def _expected_action(self, request) -> str | None:
        if request.method == "POST":
            return self.PROTECTED_POST_ACTIONS.get(request.path)

        # Protege la solicitud que inicia OAuth. El callback que intercambia
        # state/code ya fue autorizado por el proveedor y no reutiliza el token.
        if (
            request.method == "GET"
            and request.path == "/auth/o/google-oauth2/"
            and not request.GET.get("state")
            and not request.GET.get("code")
        ):
            return "login"

        return None

    @staticmethod
    def _token_from_request(request) -> str:
        if request.method == "GET":
            return request.GET.get("turnstile_token", "")

        content_type = request.content_type or ""
        if "application/json" in content_type:
            try:
                payload = json.loads(request.body or b"{}")
            except (json.JSONDecodeError, UnicodeDecodeError):
                return ""
            token = payload.get("turnstile_token", "")
            return token if isinstance(token, str) else ""

        token = request.POST.get("turnstile_token", "")
        return token if isinstance(token, str) else ""
