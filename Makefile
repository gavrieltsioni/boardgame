BIN := node_modules/.bin

.PHONY: dev build preview typecheck clean

dev: node_modules
	$(BIN)/vite --open

build: typecheck
	$(BIN)/vite build

preview: build
	$(BIN)/vite preview --open

typecheck: node_modules
	$(BIN)/tsc

clean:
	rm -rf dist node_modules

node_modules: package.json package-lock.json
	npm ci
	touch node_modules
