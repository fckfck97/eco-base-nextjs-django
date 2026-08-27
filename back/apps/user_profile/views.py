from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import UserProfile
from .serializers import UserProfileSerializer


class GetUserProfileView(APIView):
    def get(self, request, format=None):
        try:
            user = self.request.user
            user_profile = UserProfile.objects.get(user=user)
            user_profile = UserProfileSerializer(user_profile)

            return Response(
                {'profile': user_profile.data},
                status=status.HTTP_200_OK
            )
        except:
            return Response(
                {'error': 'Something went wrong when retrieving profile'},
                status=status.HTTP_404_NOT_FOUND
            )

class UpdateUserProfileView(APIView):
    def put(self, request, format=None):
        try:
            user = request.user
            data = request.data

            # Obtén el perfil del usuario
            user_profile = UserProfile.objects.get(user=user)

            # Actualiza usando el serializer
            serializer = UserProfileSerializer(user_profile, data=data, partial=True)

            if serializer.is_valid():
                serializer.save()
                return Response(
                    {'profile': serializer.data},
                    status=status.HTTP_200_OK
                )
            else:
                return Response(
                    {'errors': serializer.errors},
                    status=status.HTTP_400_BAD_REQUEST
                )
        except UserProfile.DoesNotExist:
            return Response(
                {'error': 'User profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            print(e)
            return Response(
                {'error': 'Something went wrong when updating profile'},
                status=status.HTTP_400_BAD_REQUEST
            )