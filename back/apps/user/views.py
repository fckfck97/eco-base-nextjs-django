from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from social_django.utils import psa
from rest_framework import permissions

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
@psa('social:complete')
def google_auth_callback(request, backend):
    code = request.data.get('code')
    state = request.data.get('state')

    # Verifica que el `state` esté presente y sea válido
    if not code or not state:
        return Response({'error': 'Código o parámetro `state` faltante'}, status=400)

    try:
        user = request.backend.do_auth(code, state=state)
        if user:
            # Genera un token JWT para el usuario autenticado
            token = user.auth_token.key  # Si estás usando Django Rest Framework Tokens
            return Response({'token': token, 'user': user.username})
        else:
            return Response({'error': 'Error al autenticar al usuario'}, status=400)
    except Exception as e:
        return Response({'error': str(e)}, status=500)
