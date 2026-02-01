FROM arquitectura-public-registry.ajuntament.bcn/imi/node:12.13.1-buster-slim-1 AS uibuilder

ARG API_URL
ENV REACT_APP_API_URL=$API_URL

COPY src/ui .

RUN npm install
RUN npm run build

FROM registry.ajuntament.bcn/imi/python:3.13.9-slim-trixie-1

RUN apt-get update --fix-missing || true
RUN apt-get install -y postgresql-client-common postgresql-client build-essential python3-dev  python3-cffi python3-brotli libpango-1.0-0 libpangoft2-1.0-0 locales

ENV PYTHONUNBUFFERED=1
RUN useradd lma
ENV LANG=C.UTF-8
ENV LC_ALL=C.UTF-8

RUN mkdir -p /app
COPY src/lma/pyproject.toml /app
COPY src/lma/uv.lock /app
WORKDIR /app

RUN pip install uv

ENV UV_PROJECT_ENVIRONMENT=/usr/local
RUN uv sync

COPY src/lma/wheels /app/wheels
RUN uv add wheels/*.whl

RUN chown -R lma:lma /app
COPY --chown=lma:lma ./src/lma /app

RUN mkdir -p /app/lesmevesajudes/static/form
COPY --from=uibuilder build/ /app/lesmevesajudes/static/form

# The next two lines are a quick and dirty patch; the fix will come in the next form version
RUN mkdir -p /app/lesmevesajudes/static/media
COPY --from=uibuilder build/static/media /app/lesmevesajudes/static/media

COPY ./data /app/data

RUN chown -R lma:lma /app/lesmevesajudes/static/form

RUN python manage.py collectstatic --noinput --no-post-process

COPY ./docker/is_ready.sh /srv
RUN chmod +x /srv/is_ready.sh

COPY docker/entrypoint.sh .

CMD ["sh", "entrypoint.sh"]
