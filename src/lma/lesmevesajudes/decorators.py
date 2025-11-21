from functools import wraps
from django.http import Http404
from django.conf import settings


def require_allowed_login_domain(view_func):
    @wraps(view_func)
    def _wrapped_view(request, *args, **kwargs):
        allowed_domains = getattr(settings, "ALLOWED_LOGIN_DOMAINS", [])
        is_debug = getattr(settings, "DEBUG", False)

        if is_debug:
            return view_func(request, *args, **kwargs)

        current_host = request.get_host()
        current_url = request.build_absolute_uri()

        domain_allowed = any(
            domain in current_host or domain in current_url
            for domain in allowed_domains
        )

        if not domain_allowed:
            raise Http404()

        return view_func(request, *args, **kwargs)

    return _wrapped_view


def allow_export(view_func):
    @wraps(view_func)
    def _wrapped_view(request, *args, **kwargs):
        allow_access_export = getattr(settings, "ALLOW_EXPORT", False)
        is_debug = getattr(settings, "DEBUG", False)

        if not is_debug and not allow_access_export:
            raise Http404()

        return view_func(request, *args, **kwargs)

    return _wrapped_view
