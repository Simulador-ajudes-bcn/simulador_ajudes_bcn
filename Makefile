##
# Les meves ajudes CMS v2
#
# @file
# @version 2.0

.DEFAULT_GOAL := help
.PHONY: help
TIMESTAMP := $(shell date +'%y%m%d%H%M')

help:
	@echo "Available targets:"
	@awk -F: '/^[a-zA-Z_-]+:/ { \
		if ($$2 ~ /##/) { \
			split($$2, parts, "## "); \
			printf "\033[36m%-20s\033[0m %s\n", $$1, parts[2]; \
		} else { \
			printf "\033[35m%-20s\033[0m \033[90m%s\033[0m\n", $$1, "(?)"; \
		} \
	}' $(MAKEFILE_LIST) | sort

dump-data:
	PGPASSWORD=$(QA_DB_PASSWORD) pg_dump \
		--schema lesmevesajudes \
		--host $(QA_DB_HOST) \
		--user $(QA_DB_USER) \
		--no-owner \
		--no-privileges \
		lesmevesajudes > data/current_data.sql

load-localdata:
	PGPASSWORD=$(QA_DB_PASSWORD) psql \
		--host 127.0.0.1 \
		--user postgres \
		lesmevesajudes < data/current_data.sql

update-api:
	cd src/lma && uv version --bump patch
	cd src/lma && uv version --short | xargs -I {} uv run manage.py generateschema --api-version={} --output `pwd`/../../apimanager/api.json.v3
	# At this step you need to have installed api-spec-converter: npm install -p api-spec-converter
	cd apimanager && npx api-spec-converter -f openapi_3 -t swagger_2 -s yaml api.json.v3 > api.yaml
	cd src/lma && uv run manage.py fixapischema `pwd`/../../apimanager/api.yaml

# end
