install:
	npm ci

setup: install

build:
	npm run build

start: build
	npx frontend-flight-booking-server start -s dist

lint:
	npm run lint

test:
	npm test

.PHONY: install setup build start lint test
