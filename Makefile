.PHONY: lint lint-fix lint-fix-unsafe format-md githooks precommit

# Install Husky Git hooks.
githooks:
	npm run prepare-husky

# Run the pre-commit checks against staged files.
precommit:
	npm run lint-staged

lint:
	bash tools/lint/check.sh

lint-fix:
	bash tools/lint/check.sh --fix

lint-fix-unsafe:
	bash tools/lint/check.sh --fix-unsafe

# Format non-test Markdown files with Prettier (80 character line wrap).
format-md:
	tools/lint/node_modules/.bin/prettier --config tools/lint/prettier.json --prose-wrap always --print-width 80 --write "**/*.md" "!test/**/*.md" "!ui/test/**/*.md"
