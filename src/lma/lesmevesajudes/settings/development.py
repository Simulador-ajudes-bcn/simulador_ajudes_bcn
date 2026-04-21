from .default import *


INSTALLED_APPS = INSTALLED_APPS + ["corsheaders"]


MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.middleware.locale.LocaleMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "dashboard.middleware.StatsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.middleware.locale.LocaleMiddleware",
    "wagtail.contrib.redirects.middleware.RedirectMiddleware",
]

ALLOWED_HOSTS = ["127.0.0.1", "localhost"]

# Those used by the form
CORS_ALLOWED_ORIGINS = [
    "http://127.0.0.1:2000",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "http://127.0.0.1:3002",
    "http://localhost:2000",
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3002",
]
# CORS_ALLOW_ALL_ORIGINS = True
# CORS_ALLOW_METHODS = ["GET", "OPTIONS", "POST"]

ALLOW_HTML_REPORT = True
OVERRIDE_HOSTNAME = False