.PHONY: lint lint-fix lint-fix-unsafe format-md

lint:
	bash tools/lint/check.sh

lint-fix:
	bash tools/lint/check.sh --fix

lint-fix-unsafe:
	bash tools/lint/check.sh --fix-unsafe

# Format tracked Markdown files with 80-column wrapping.
format-md:
	git ls-files -z -- '*.md' | xargs -0 tools/lint/node_modules/.bin/prettier --prose-wrap always --print-width 80 --write --
