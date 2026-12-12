install:
	npm ci

setup: install

build:
	npm run build

.PHONY: install setup build
