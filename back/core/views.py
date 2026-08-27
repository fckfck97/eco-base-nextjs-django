"""Vistas propias del proyecto que no pertenecen a ninguna app de negocio."""

from django.conf import settings
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView


class TurnstileConfigView(APIView):
    """Entrega la site key pública del widget.

    Next.js no almacena ninguna clave de Turnstile: pide esta al backend, que
    es el único lugar donde viven la site key y la secret key.
    """

    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"site_key": settings.TURNSTILE_SITE_KEY})
