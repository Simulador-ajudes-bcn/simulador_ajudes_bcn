#!/bin/bash

set -e

# Returns the value of the given property of the given property file
# $1 is the full path and filename of the property file
# $2 is the name of the property

function getPropertyValueFromPropertyFile {
	propertyName="${2}"
	propertyPathAndFileName="${1}"
	if [ -e $propertyPathAndFileName ]; then
		# The given file exists
		propertyValue=$(grep "$propertyName=" $propertyPathAndFileName | cut -d'=' -f2)
		if [ ! -z "$propertyValue" -a "$propertyValue" != " " ]; then
			# The given property exists within the given file
			echo $propertyValue
		else
			# The given property does not exist within the given file
			exit 1
		fi
	else
		# The given file soes not exist
		exit 1
	fi
}

function copyClientId {
	echo "Copying the 'clientId' property from '/k8s/nonsecretconfigmaps/apimanagercredentials/apimanagerconsumercredentials.properties' to a new JSON file '/app/clientid.json'"
	clientId=$(getPropertyValueFromPropertyFile /k8s/nonsecretconfigmaps/apimanagercredentials/apimanagerconsumercredentials.properties clientId)
	echo $clientId
	echo "{\"clientId\": \"$clientId\"}" > /app/clientid.json
}

test -f /k8s/nonsecretconfigmaps/apimanagercredentials/apimanagerconsumercredentials.properties && copyClientId

# python manage.py migrate --database=default  # Is this valid for a new installation?

if [ -z $DEVENV ]; then
# It is not DEV environment

echo ">>> Production mode >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>"
echo $DJANGO_SETTINGS_MODULE
echo $DB_USER
echo $DB_HOST

PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -U ${DB_USER} -d ${DB_NAME} -v ON_ERROR_STOP=1 -a -f data/update_schemas.sql
PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -U ${DB_USER} -d ${DB_NAME} -v ON_ERROR_STOP=1 -a -f data/current_data.sql
python manage.py migrate --database=default
python manage.py migrate --database=shared
PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -U ${DB_USER} -d ${DB_NAME} -v ON_ERROR_STOP=1 -a -f data/clean_tables.sql

fi

uwsgi --module=lesmevesajudes.wsgi:application --http=0.0.0.0:${APP_PORT} --http-chunked-input