FROM arquitectura-public-registry.ajuntament.bcn/imi/python:3.11.1-slim-bullseye-1

ENV PYTHONUNBUFFERED=1

RUN apt-get update --fix-missing || true
RUN apt-get install -y postgresql-client-common postgresql-client build-essential python3-dev  python3-cffi python3-brotli libpango-1.0-0 libpangoft2-1.0-0

RUN mkdir -p /srv/app

COPY ./src/lma/pyproject.toml /srv/app/pyproject.toml
COPY ./src/lma/uv.lock /srv/app/uv.lock
COPY ./src/lma/wheels /srv/wheels

WORKDIR /srv/app

RUN --mount=from=ghcr.io/astral-sh/uv,source=/uv,target=/bin/uv \
    uv pip install --system -r pyproject.toml && \
    uv pip install --system /srv/wheels/*.whl

RUN useradd lma
RUN chown lma:lma /srv/app

COPY --chown=lma:lma ./src/lma /srv/app
COPY --chown=lma ./data/ /srv/data

USER lma

RUN python manage.py collectstatic --noinput

COPY --chown=lma ./docker/entrypoint.sh .

CMD ["sh", "entrypoint.sh"]
