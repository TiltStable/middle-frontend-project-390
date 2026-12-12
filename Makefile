install:
	npm ci

setup: install

build:
	npm run build

lint:
	npm run lint

test:
	npm test

.PHONY: install setup build lint test
