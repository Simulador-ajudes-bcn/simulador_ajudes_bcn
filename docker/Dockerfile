FROM arquitectura-public-registry.ajuntament.bcn/imi/python:3.11.1-slim-bullseye-1

ENV PYTHONUNBUFFERED 1

RUN apt-get update  --fix-missing || true
RUN apt-get install -y postgresql-client-common postgresql-client build-essential python3-dev

RUN mkdir -p /srv/app

RUN pip install --upgrade pip
RUN pip install poetry

WORKDIR /srv

COPY ./src/lma/pyproject.toml /srv/pyproject.toml
COPY ./src/lma/poetry.lock /srv/poetry.lock
COPY ./src/lma/wheels /srv/wheels

RUN poetry config virtualenvs.create false
RUN poetry install

COPY ./src/lma /srv
COPY ./data/ /srv/data

RUN python manage.py collectstatic --noinput

COPY ./docker/entrypoint.sh .

CMD sh entrypoint.sh