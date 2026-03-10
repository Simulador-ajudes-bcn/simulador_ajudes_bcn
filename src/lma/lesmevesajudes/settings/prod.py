from .default import *


DEBUG = False
INSTALLED_APPS = INSTALLED_APPS + ["corsheaders"]
ALLOW_EXPORT = False
ADMIN_ALLOWED = False

if SECRET_KEY == DEFAULT_SECRET_KEY:
    raise Exception("SECRET_KEY cannot be the DEFAULT_SECRET_KEY")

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
    #
    "lesmevesajudes.int.ocp.bcn.cat",
    "lesmevesajudes.pre.ocp.bcn.cat",
    #
    "lesmevesajudes.ocp.bcn.cat",
    "lesmevesajudes.barcelona.cat",
    "lesmevesajudes.bcn.cat",
    "lesmevesajudes-pre.bcn.cat",
    "lmadashboard.ajuntament.bcn",
    "lmadashboard-pre.ajuntament.bcn",
]

USE_X_FORWARDED_HOST = True

# Únicament permetem l'accés al admin des de les urls internes
ADMIN_ALLOWED_HOSTS = [
    "lesmevesajudes.ocp.bcn.cat",
    "lesmevesajudes.pre.ocp.bcn.cat"
]

CORS_ALLOWED_ORIGINS = [
    # Local
    "http://127.0.0.1:3000",
    #
    "http://lesmevesajudes.int.ocp.bcn.cat",
    "https://lesmevesajudes.int.ocp.bcn.cat",
    "http://lesmevesajudes.pre.ocp.bcn.cat",
    "https://lesmevesajudes.pre.ocp.bcn.cat",
    "http://lesmevesajudes.ocp.bcn.cat",
    "https://lesmevesajudes.ocp.bcn.cat",
    #
    "http://lesmevesajudes.barcelona.cat",
    "https://lesmevesajudes-pre.bcn.cat",
    "https://lesmevesajudes.barcelona.cat",
    "http://lesmevesajudes.bcn.cat",
    "https://lesmevesajudes.bcn.cat",
    #
    "https://lmadashboard.ajuntament.bcn",
    "https://lmadashboard-pre.ajuntament.bcn",
]

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "verbose": {
            "format": "{levelname} {asctime} {module} {message}",
            "style": "{",
        },
        "simple": {
            "format": "{levelname} {message}",
            "style": "{",
        },
    },
    "handlers": {
        "console": {
            "level": os.environ.get("LOG_LEVEL", "DEBUG"),
            "class": "logging.StreamHandler",
            "formatter": "simple",
        },
    },
    "loggers": {
        "django": {
            "handlers": ["console"],
            "level": os.environ.get("LOG_LEVEL", "DEBUG"),
            "propagate": True,
        },
    },
}

