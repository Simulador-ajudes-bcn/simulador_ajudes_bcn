"""
URL configuration for lesmevesajudes project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/4.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""

from .views import MenuView
from dashboard.views import PublicStatsView
from django.conf.urls.static import static
from django.conf import settings
from django.urls import include, path
from django.contrib import admin
from wagtail.admin import urls as wagtailadmin_urls
from wagtail import urls as wagtail_urls
from wagtail.documents import urls as wagtaildocs_urls
from django.conf.urls.i18n import i18n_patterns
from django.contrib.auth.views import LoginView
from .decorators import require_allowed_login_domain
from .views import ExportView, ClientIdView

urlpatterns = [
    path("dashboard/", include("dashboard.urls")),
    path("lesmevesajudes/", include("simulations.urls")),
    path("stats", PublicStatsView.as_view(), name="stats"),
    path("documents/", include(wagtaildocs_urls)),
    path("frontend/", include("frontend.urls")),
    path("export/<item>", ExportView.as_view(), name="export"),
]

urlpatterns = urlpatterns + static(
    settings.MEDIA_URL, document_root=settings.MEDIA_ROOT
)

login_view = require_allowed_login_domain(
    LoginView.as_view(template_name="lma/login.html")
)

if settings.ADMIN_ALLOWED:
    urlpatterns = urlpatterns + [
        path("admin/login/", login_view, name="admin_login"),
        path("edit/login/", login_view, name="wagtail_login"),
        path("login/", login_view, name="login"),
        path("menu/", MenuView.as_view(), name="staff-menu"),
        path("admin/", admin.site.urls),
        path("edit/", include(wagtailadmin_urls)),
    ]

urlpatterns = urlpatterns + i18n_patterns(
    # For anything not caught by a more specific rule above, hand over to
    # Wagtail's page serving mechanism. This should be the last pattern in
    # the list:
    path("", include(wagtail_urls)),
    path("clientid", ClientIdView.as_view(), name="clientid"),
    # Alternatively, if you want Wagtail pages to be served from a subpath
    # of your site, rather than the site root:
    #    path("pages/", include(wagtail_urls)),
    prefix_default_language=False,
)
