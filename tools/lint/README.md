# Shared lint checks

Use Node.js 22, uv, and Docker Compose v2 to run the same checks as GitHub Actions.
The tool dependencies are locked separately from the app.

```bash
npm ci --prefix tools/lint --ignore-scripts
make lint
```

By default, the script checks formatting on JavaScript changed since `HEAD`,
including staged and unstaged edits to tracked files. Pass the target branch
to include committed changes since the merge base.

```bash
LINT_BASE=origin/master make lint
```

Use `make lint-fix` to apply ESLint's automatic fixes and Prettier formatting to
tracked JavaScript, and Ruff's safe fixes and formatting to tracked Python.
This includes files without recent changes. Review the diff and the remaining
diagnostics.

```bash
make lint-fix
```

Use `make lint-fix-unsafe` to opt in to Ruff's unsafe fixes as well as its safe
fixes and Python formatting. This mode writes Python files and checks JavaScript.

```bash
make lint-fix-unsafe
```

Format tracked Markdown files with 80-column wrapping:

```bash
make format-md
```

Changed JavaScript formatting, shell and Python syntax, and root Compose
configuration are blocking checks. The full Prettier, ESLint, and Ruff reports
are advisory while the baseline is being cleaned up. The default mode and CI
leave source files untouched. Shell syntax and Compose configuration errors
require manual corrections. All modes validate Compose without starting
containers.

The shared files live in `tools/lint/` and `.github/workflows/lint.yml`. The
workflow checks pull requests and pushes to the repository's default branch.
