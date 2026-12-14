from rest_framework import permissions, status
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.response import Response
from rest_framework.views import APIView

from core.api import execute_command

from .serializers import UserSerializer
from .services import UserNotFound, refresh_access_token, request_otp, verify_otp
from .tokens import TokenError


class OtpRequestView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request):
        try:
            execute_command(request_otp, phone_number=request.data.get("phone_number"))
        except UserNotFound as error:
            return Response({"detail": str(error)}, status=404)
        return Response({"detail": "Код отправлен.", "user_exists": True})


class OtpVerifyView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request):
        try:
            user, access, refresh = execute_command(
                verify_otp, phone_number=request.data.get("phone_number"),
                code=request.data.get("code", ""),
            )
        except UserNotFound as error:
            return Response({"detail": str(error)}, status=404)
        return Response({
            "access": access,
            "refresh": refresh,
            "user": UserSerializer(user).data,
            "created": False,
            "detail": "Вход выполнен.",
        })


class TokenRefreshView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request):
        token = request.data.get("refresh")
        if not token:
            return Response({"refresh": ["Укажите refresh-токен."]}, status=400)
        try:
            return Response({"access": refresh_access_token(token)})
        except TokenError as error:
            raise AuthenticationFailed(str(error)) from error


class CurrentUserView(APIView):
    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
