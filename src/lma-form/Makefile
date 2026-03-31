.DEFAULT_GOAL := help
SHELL := bash
.PHONY: help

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

run-editor:  ## Carrega l'editor
	pnpm dev-editor

run-client:  ## Carrega el client
	pnpm dev-client

run-backend-form:  ## Carrega el formulari backend unificat
	pnpm dev-backend-form

run-server:  ## Carrega el servidor de desenvolupament
	pnpm dev-server

format:  ## Dona format al codi
	pnpm exec prettier . --write

build:  ## Construeix l'aplicació i actual·litza el backend
	pnpm build-client
	pnpm build-backend-form
	mkdir -p ../lma/lesmevesajudes/static/front/client ../lma/lesmevesajudes/static/front/backend-form
	mv apps/lma-form-client/dist/assets/* ../lma/lesmevesajudes/static/front/client
	mv apps/lma-backend-form/dist/assets/* ../lma/lesmevesajudes/static/front/backend-form
