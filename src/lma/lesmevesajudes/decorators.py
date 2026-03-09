from functools import wraps
from django.http import Http404
from django.conf import settings


def allowed_admin_hosts(view_func):
    @wraps(view_func)
    def _wrapped_view(request, *args, **kwargs):
        allowed_hosts = getattr(settings, "ADMIN_ALLOWED_HOSTS", [])
        is_debug = getattr(settings, "DEBUG", False)

        if is_debug:
            return view_func(request, *args, **kwargs)

        current_host = request.get_host()

        host_allowed = any(
            host in current_host
            for host in allowed_hosts
        )

        if not host_allowed:
            raise Http404()

        return view_func(request, *args, **kwargs)

    return _wrapped_view


def allow_export(view_func):
    @wraps(view_func)
    def _wrapped_view(request, *args, **kwargs):
        allow_access_export = getattr(settings, "ALLOW_EXPORT", False)
        is_pro = not getattr(settings, "DEBUG", False)

        if is_pro or not allow_access_export:
            raise Http404()

        return view_func(request, *args, **kwargs)

    return _wrapped_view
