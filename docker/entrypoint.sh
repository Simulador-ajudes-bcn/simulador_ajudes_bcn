#!/bin/sh

# echo ">>> Creating table"
# PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -U ${DB_USER} -d ${DB_NAME} -a -f data/createtable.sql

python manage.py migrate --database=default

if [ -z $DEVENV ]; then
# It is not DEV environment

echo ">>> Production mode >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>"
echo $DJANGO_SETTINGS_MODULE
echo $DB_USER
echo $DB_HOST

PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -U ${DB_USER} -d ${DB_NAME} -a -f data/createschemas.sql
PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -U ${DB_USER} -d ${DB_NAME} -a -f data/current_data.sql
python manage.py migrate --database=default
python manage.py migrate --database=shared
PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -U ${DB_USER} -d ${DB_NAME} -a -f data/clean_tables.sql

fi

DJANGO_SUPERUSER_PASSWORD=mysecretpassword python manage.py createsuperuser --username root --email root@admin.com --no-input || true
# poetry run gunicorn lesmevesajudes.wsgi --bind 0.0.0.0:3001 --access-logfile -
uwsgi --module=lesmevesajudes.wsgi:application --http=0.0.0.0:3001 --http-chunked-input
