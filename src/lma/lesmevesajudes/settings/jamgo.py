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

ALLOWED_HOSTS = [
    "127.0.0.1",
    "lesmevesajudes.jamgo.org",
    "lesmevesajudesnew.jamgo.org",
    "localhost",
    "lmaadmin.jamgo.org",
]

CORS_ALLOWED_ORIGINS = [
    "http://127.0.0.1:3000",
    "http://127.0.0.1:8000",
    "http://localhost:2000",
    "https://lesmevesajudes.jamgo.org",
    "https://lesmevesajudesnew.jamgo.org",
    "https://lmaadmin.jamgo.org",
]

CSRF_TRUSTED_ORIGINS = ["https://lmaadmin.jamgo.org"]

# CORS_ALLOW_ALL_ORIGINS = True
# CORS_ALLOW_METHODS = ["GET", "OPTIONS", "POST"]

ALLOW_HTML_REPORT = True
