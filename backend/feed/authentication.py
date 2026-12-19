"""
Prototype authentication: identifies the user from the X-Username header.

This is NOT secure (anyone can claim any username) and exists only so the
prototype works without a login flow. Replace with session or token auth
before real use.

Having it as a DRF authentication class (instead of per-view helpers) means
request.user is populated on EVERY request, including GETs, so fields like
`is_liked` are correct after a page reload.
"""
import re

from django.contrib.auth.models import User
from rest_framework import authentication, exceptions

USERNAME_RE = re.compile(r'^[A-Za-z0-9_.-]{1,30}$')


class UsernameHeaderAuthentication(authentication.BaseAuthentication):
    header = 'X-Username'

    def authenticate(self, request):
        username = request.headers.get(self.header, '').strip()
        if not username:
            return None  # anonymous

        if not USERNAME_RE.match(username):
            raise exceptions.AuthenticationFailed(
                'Username must be 1-30 characters: letters, numbers, _ . -'
            )

        user, _ = User.objects.get_or_create(username=username)
        return (user, None)

    def authenticate_header(self, request):
        # Makes DRF answer 401 (not 403) when credentials are missing
        return self.header
