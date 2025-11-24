##
# Project name
#
# @file
# @version 0.1

.DEFAULT_GOAL := help
.PHONY: help build
TIMESTAMP := $(shell date +'%y%m%d%H%M')

help:  ## Help
	@echo "Available targets:"
	@awk -F: '/^[a-zA-Z_-]+:/ { \
		if ($$2 ~ /##/) { \
			split($$2, parts, "## "); \
			printf "\033[36m%-20s\033[0m %s\n", $$1, parts[2]; \
		} else { \
			printf "\033[35m%-20s\033[0m \033[90m%s\033[0m\n", $$1, "(?)"; \
		} \
	}' $(MAKEFILE_LIST) | sort

shell:  ## Execute shell in the web UI container (perfect for executting `npm install`). So you do not need node locally, it maps the full path.
	docker run -ti -v ${PWD}:/app --network host --user node node:12.13.1-buster-slim bash

run:  ## Locally start the web UI. So you do not need node locally, it maps the full path.
	docker run -ti -v ${PWD}:/app --network host --user node node:12.13.1-buster-slim npm start --prefix /app

build:
	docker run -ti -v ${PWD}:/app --network host --user node node:12.13.1-buster-slim npm run build --prefix /app

link:
	ln -s ${PWD}/build/ ../lma/lesmevesajudes/static/form

# end
