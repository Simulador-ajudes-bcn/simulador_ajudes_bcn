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

rundb:  ## Arrenca una base de dades per desenvolupament
ifndef DB_PATH
	$(error DB_PATH is not set.)
endif
	docker run -ti --rm --env-file .db.env --network lma-network --name lma-db -v ${DB_PATH}/lma:/var/lib/postgresql/data/ -v /tmp:/tmp -p 5432:5432 postgres:14

create-network:
	docker network create lma-network

start-devenv:  ## Starts the development environment
	# This should be the same command as rundb adding the -d flag
	docker run -ti -d --rm --env-file .db.env --network lma-network --name lma-db -v ${DB_PATH}/lma:/var/lib/postgresql/data/ -v /tmp:/tmp -p 5432:5432 postgres:14 || true
	NOTCHUNKED=1 DJANGO_SETTINGS_MODULE=lesmevesajudes.settings.development uv run manage.py runserver

# end
