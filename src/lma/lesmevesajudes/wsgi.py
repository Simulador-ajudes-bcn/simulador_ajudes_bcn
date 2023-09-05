"""
WSGI config for lesmevesajudes project.

It exposes the WSGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/4.2/howto/deployment/wsgi/
"""

import os

from django.core.wsgi import get_wsgi_application
from uwsgi_chunked import Chunked

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "lesmevesajudes.settings")

# application = get_wsgi_application()
# We apply the Chunked wrapper to allow chunked requests
application = Chunked(get_wsgi_application())
