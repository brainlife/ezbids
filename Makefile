.PHONY: lint lint-fix lint-fix-unsafe githooks precommit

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
