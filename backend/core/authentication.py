from rest_framework import authentication, exceptions

from users.tokens import TokenError, read_token


class SignedBearerAuthentication(authentication.BaseAuthentication):
    keyword = "Bearer"

    def authenticate(self, request):
        header = authentication.get_authorization_header(request).split()
        if not header:
            return None
        if header[0].decode().lower() != self.keyword.lower():
            return None
        if len(header) != 2:
            raise exceptions.AuthenticationFailed("Некорректный заголовок авторизации.")
        try:
            user = read_token(header[1].decode(), "access")
        except TokenError as error:
            raise exceptions.AuthenticationFailed(str(error)) from error
        return user, header[1].decode()
