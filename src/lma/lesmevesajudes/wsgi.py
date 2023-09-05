"""
WSGI config for lesmevesajudes project.

It exposes the WSGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/4.2/howto/deployment/wsgi/
"""

import os
from django.core.wsgi import get_wsgi_application
from uwsgi_chunked import Chunked
import logging

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "lesmevesajudes.settings")

if os.environ.get("NOTCHUNKED", None) is not None:
    application = get_wsgi_application()
else:
    logging.info(f"{'*' * 40} - EXPECTING CHUNKED REQUESTS - {'*' * 40}")
    # We apply the Chunked wrapper to allow chunked requests
    application = Chunked(get_wsgi_application())
