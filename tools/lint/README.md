# Shared lint checks

Use Node.js 22, uv, and Docker Compose v2 to run the same checks as GitHub Actions.
The tool dependencies are locked separately from the app.

JavaScript formatting follows [brainlife/ezbids](https://github.com/brainlife/ezbids).
The shared Prettier version and options mirror its npm lockfile and Prettier
configuration.

```bash
npm ci --prefix tools/lint --ignore-scripts
bash tools/lint/check.sh
```

The pre-commit formatter uses the same pinned Prettier configuration:

```bash
npm run lint-staged
```

ESLint exclusions are defined in `tools/lint/eslint.json`. Prettier exclusions
use the repository `.prettierignore` file because Prettier's JSON configuration
only contains formatting options.

By default, the script checks formatting on changed Prettier-supported files
since `HEAD`, including staged and unstaged edits to tracked files. Test trees
and test-named files (`test/`, `tests/`, `__tests__/`, `*.test.*`, and `*.spec.*`)
plus lockfiles and generated schema assets are excluded. Pass the target branch
to include committed changes since the merge base.

```bash
LINT_BASE=origin/master bash tools/lint/check.sh
```

Use `--fix` to apply ESLint's automatic fixes and Prettier formatting to tracked
JavaScript, TypeScript, Vue, JSON, YAML, Markdown, and HTML files, and Ruff's
safe fixes and formatting to tracked Python. This includes files without recent
changes. Review the diff and the remaining diagnostics.

```bash
bash tools/lint/check.sh --fix
```

Use `--fix-unsafe` to opt in to Ruff's unsafe fixes as well as its safe fixes and
Python formatting. This mode writes Python files and checks JavaScript.

```bash
bash tools/lint/check.sh --fix-unsafe
```

Prettier differences, ESLint warnings/errors, shell and Python syntax, Ruff
findings, and root Compose configuration errors fail the check. The default
mode and CI leave source files untouched. Checks continue across groups so one
invocation reports all findings, then returns nonzero if any check failed. All
modes validate Compose without starting containers.

The shared files live in `tools/lint/` and `.github/workflows/lint.yml`. The
workflow checks pull requests and pushes to the repository's default branch.
