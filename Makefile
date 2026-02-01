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
		lesmevesajudes > data/current_data.sql

load-localdata:
	PGPASSWORD=$(QA_DB_PASSWORD) psql \
		--host 127.0.0.1 \
		--user postgres \
		lesmevesajudes < data/current_data.sql

# end
