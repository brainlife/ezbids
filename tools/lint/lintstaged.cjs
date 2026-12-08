const path = require('node:path');

const prettier = path.join(__dirname, 'node_modules/.bin/prettier');
const config = path.join(__dirname, 'prettier.json');
const ignore = path.join(process.cwd(), '.prettierignore');
const extensions = new Set(['.js', '.cjs', '.mjs', '.jsx', '.ts', '.vue', '.json', '.yaml', '.yml', '.md', '.html']);

function shellQuote(value) {
    return `'${value.replaceAll("'", "'\"'\"'")}'`;
}

function shouldFormat(file) {
    return extensions.has(path.extname(file).toLowerCase());
}

module.exports = (stagedFiles) =>
    stagedFiles
        .filter(shouldFormat)
        .map(
            (file) =>
                `${shellQuote(prettier)} --config ${shellQuote(config)} --ignore-path ${shellQuote(ignore)} --write -- ${shellQuote(path.resolve(file))}`
        );
