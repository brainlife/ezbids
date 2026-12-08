#!/usr/bin/env bash
set -euo pipefail

mode=${1:---check}
if (( $# > 1 )) || [[ $mode != --check && $mode != --fix && $mode != --fix-unsafe ]]; then
    printf 'Usage: %s [--check|--fix|--fix-unsafe]\n' "$0" >&2
    exit 2
fi

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.."
tools=tools/lint
base=${LINT_BASE:-HEAD}
if [[ $base =~ ^0+$ ]]; then base=HEAD; fi
base_commit=$(git rev-parse --verify --end-of-options "$base^{commit}")
base_commit=$(git merge-base "$base_commit" HEAD)

test_paths=(
    ':(exclude,glob)**/test/**'
    ':(exclude,glob)**/tests/**'
    ':(exclude,glob)**/__tests__/**'
    ':(exclude,glob)**/test.*'
    ':(exclude,glob)**/test_*'
    ':(exclude,glob)**/*_test.*'
    ':(exclude,glob)**/*.test.*'
    ':(exclude,glob)**/*.spec.*'
)

javascript_paths=(
    '*.js' '*.cjs' '*.mjs' '*.jsx' '*.ts' '*.vue'
    "${test_paths[@]}"
)

prettier_paths=(
    "${javascript_paths[@]}"
    '*.json' '*.yaml' '*.yml' '*.md' '*.html'
)

javascript=()
while IFS= read -r -d '' path; do
    [[ -f $path && ! -L $path ]] && javascript+=("$path")
done < <(git ls-files -z -- "${javascript_paths[@]}")

changed_prettier=()
while IFS= read -r -d '' path; do
    [[ -f $path && ! -L $path ]] && changed_prettier+=("$path")
done < <(git diff --name-only -z --diff-filter=ACMRT "$base_commit" -- "${prettier_paths[@]}")

prettier_files=()
while IFS= read -r -d '' path; do
    [[ -f $path && ! -L $path ]] && prettier_files+=("$path")
done < <(git ls-files -z -- "${prettier_paths[@]}")

python=()
while IFS= read -r -d '' path; do
    [[ -f $path && ! -L $path ]] && python+=("$path")
done < <(git ls-files -z -- '*.py' '*.pyi' "${test_paths[@]}")

compose=()
while IFS= read -r -d '' path; do
    [[ -f $path && ! -L $path ]] && compose+=("$path")
done < <(git ls-files -z -- ':(top,glob)compose*.yml' ':(top,glob)compose*.yaml' \
    ':(top,glob)docker-compose*.yml' ':(top,glob)docker-compose*.yaml')

prettier=("$tools/node_modules/.bin/prettier" --config "$tools/prettier.json" \
    --no-editorconfig --ignore-path .prettierignore)
eslint=("$tools/node_modules/.bin/eslint" --no-eslintrc --max-warnings 0 \
    --config "$tools/eslint.json")
ruff=(uvx --from ruff==0.17.6 ruff)
overall_status=0

run_check() {
    local name=$1 status=0
    shift
    "$@" || status=$?
    if ((status != 0)); then
        printf '%s reported findings.\n' "$name" >&2
        if ((status > overall_status)); then overall_status=$status; fi
    fi
    return 0
}

if [[ $mode == --fix ]] && ((${#javascript[@]})); then
    printf 'Applying ESLint fixes to tracked JavaScript\n'
    run_check ESLint "${eslint[@]}" --fix -- "${javascript[@]}"
fi

if [[ $mode == --fix ]] && ((${#prettier_files[@]})); then
    printf 'Formatting tracked Prettier files\n'
    run_check Prettier "${prettier[@]}" --write -- "${prettier_files[@]}"
fi

if [[ $mode != --check ]] && ((${#python[@]})); then
    ruff_safety=--no-unsafe-fixes
    if [[ $mode == --fix-unsafe ]]; then
        ruff_safety=--unsafe-fixes
        printf 'Applying safe and unsafe Ruff fixes to tracked Python\n'
    else
        printf 'Applying safe Ruff fixes to tracked Python\n'
    fi
    run_check 'Ruff fix' "${ruff[@]}" check --isolated --no-cache --fix-only "$ruff_safety" -- "${python[@]}"
    printf 'Formatting tracked Python\n'
    run_check 'Ruff format' "${ruff[@]}" format --isolated --no-cache -- "${python[@]}"
fi

if ((${#changed_prettier[@]})); then
    printf 'Checking changed Prettier files formatting\n'
    run_check 'Changed Prettier files' "${prettier[@]}" --check -- "${changed_prettier[@]}"
fi

printf 'Checking shell syntax\n'
while IFS= read -r -d '' path; do
    if [[ -f $path && ! -L $path ]]; then
        run_check "Shell syntax: $path" bash -n -- "$path"
    fi
done < <(git ls-files -z -- '*.sh' .husky/pre-commit "${test_paths[@]}")

if ((${#compose[@]})); then
    printf 'Checking Compose configuration\n'
    env_file=/dev/null
    if [[ -f example.env ]]; then env_file=example.env; fi
    for path in "${compose[@]}"; do
        run_check "Compose configuration: $path" docker compose --env-file "$env_file" -f "$path" config --quiet
    done
fi

if ((${#python[@]})); then
    printf 'Checking Python syntax\n'
    run_check 'Python syntax' "${ruff[@]}" check --isolated --no-cache --no-fix --select E9 -- "${python[@]}"
    run_check 'Ruff lint' "${ruff[@]}" check --isolated --no-cache --no-fix --output-format concise -- "${python[@]}"
    run_check 'Ruff format' "${ruff[@]}" format --isolated --no-cache --check --output-format concise -- "${python[@]}"
fi

if ((${#prettier_files[@]})); then
    run_check 'Prettier baseline' "${prettier[@]}" --list-different -- "${prettier_files[@]}"
fi

if ((${#javascript[@]})); then
    if [[ $mode != --fix ]]; then
        run_check ESLint "${eslint[@]}" -- "${javascript[@]}"
    fi
fi

exit "$overall_status"
