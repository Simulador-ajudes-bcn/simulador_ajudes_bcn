#!/bin/sh

# echo ">>> Creating table"
# PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -U ${DB_USER} -d ${DB_NAME} -a -f data/createtable.sql

python manage.py migrate

if [ -z $DEVENV ]; then
# It is not DEV environment

echo ">>> Production mode"
echo $DJANGO_SETTINGS_MODULE
echo $DB_USER
echo $DB_HOST

python manage.py flushbenefits
python manage.py loaddata --format yaml resources/organisations.yaml
python manage.py loaddata --format yaml resources/categories.yaml
python manage.py loaddata --format yaml resources/benefits.yaml
python manage.py flushtranslations
python manage.py loaddata --format yaml resources/translations.yaml
python manage.py loaddata --format yaml resources/municipis.yaml
python manage.py loaddata --format yaml resources/wealth.yaml
# python manage.py recalculatestats  # not required as there is an endpoint for this

fi

DJANGO_SUPERUSER_PASSWORD=mysecretpassword python manage.py createsuperuser --username root --email root@admin.com --no-input
# poetry run gunicorn lesmevesajudes.wsgi --bind 0.0.0.0:3001 --access-logfile -
poetry run uwsgi --module=lesmevesajudes.wsgi:application --http=0.0.0.0:3001 --http-chunked-input