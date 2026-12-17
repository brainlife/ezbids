import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { getDatasetName, safeDatasetName, telemetryUrl, tree, validateFinalDataset } from './bids.utils';

function withTempDir(prefix: string, run: (root: string) => void): void {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), `ezbids-${prefix}-`));
    try {
        run(root);
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
    }
}

describe('bids.utils', () => {
    describe('tree', () => {
        it('prints the root basename then nothing when the directory is empty', () => {
            withTempDir('tree-empty', (root) => {
                const name = path.basename(root);
                expect(tree(root)).toBe(`${name}\n`);
            });
        });

        it('lists directories before files, then names case-insensitively (en)', () => {
            withTempDir('tree-sort', (root) => {
                fs.mkdirSync(path.join(root, 'B_folder'));
                fs.writeFileSync(path.join(root, 'a.txt'), '');
                fs.writeFileSync(path.join(root, 'Z.txt'), '');
                const out = tree(root);
                const base = path.basename(root);
                expect(out).toBe(`${base}\n` + '├── B_folder\n' + '├── a.txt\n' + '└── Z.txt\n');
            });
        });

        it('uses ├── for non-last siblings and └── for the last entry', () => {
            withTempDir('tree-connectors', (root) => {
                fs.writeFileSync(path.join(root, 'first.txt'), '');
                fs.writeFileSync(path.join(root, 'last.txt'), '');
                const base = path.basename(root);
                expect(tree(root)).toBe(`${base}\n` + '├── first.txt\n' + '└── last.txt\n');
            });
        });

        it('indents nested directories with tree branches', () => {
            withTempDir('tree-nested', (root) => {
                fs.mkdirSync(path.join(root, 'parent', 'child'), { recursive: true });
                fs.writeFileSync(path.join(root, 'parent', 'child', 'leaf.txt'), '');
                const base = path.basename(root);
                expect(tree(root)).toBe(`${base}\n` + '└── parent\n' + '    └── child\n' + '        └── leaf.txt\n');
            });
        });

        it('with maxDepth > 0, stops descending when depth reaches maxDepth (no deeper files listed)', () => {
            withTempDir('tree-depth', (root) => {
                fs.mkdirSync(path.join(root, 'outer', 'inner'), { recursive: true });
                fs.writeFileSync(path.join(root, 'outer', 'inner', 'deep.txt'), '');
                const base = path.basename(root);
                const out = tree(root, 2);
                expect(out).toBe(`${base}\n` + '└── outer\n' + '    └── inner\n');
                expect(out).not.toContain('deep.txt');
            });
        });

        it('with maxDepth 0, descends without an artificial depth cap', () => {
            withTempDir('tree-unlimited', (root) => {
                fs.mkdirSync(path.join(root, 'd1', 'd2', 'd3'), { recursive: true });
                fs.writeFileSync(path.join(root, 'd1', 'd2', 'd3', 'f.txt'), '');
                const out = tree(root, 0);
                expect(out).toContain('d3');
                expect(out).toContain('f.txt');
            });
        });

        it('when readdir fails (e.g. missing subpath), stops that branch without throwing', () => {
            const missing = path.join(os.tmpdir(), `ezbids-tree-missing-${Date.now()}`);
            const name = path.basename(path.resolve(missing));
            expect(tree(missing)).toBe(`${name}\n`);
        });
    });

    describe('getDatasetName', () => {
        it('returns datasetDescription.Name from finalized.json', () => {
            withTempDir('gdn-ok', (root) => {
                fs.writeFileSync(
                    path.join(root, 'finalized.json'),
                    JSON.stringify({ datasetDescription: { Name: 'My Study' } }),
                    'utf8'
                );
                expect(getDatasetName(root)).toBe('My Study');
            });
        });

        it('throws when Name is missing', () => {
            withTempDir('gdn-no-name', (root) => {
                fs.writeFileSync(path.join(root, 'finalized.json'), JSON.stringify({ datasetDescription: {} }), 'utf8');
                expect(() => getDatasetName(root)).toThrow('datasetDescription.Name not found');
            });
        });

        it('throws when Name is not a string', () => {
            withTempDir('gdn-bad-type', (root) => {
                fs.writeFileSync(
                    path.join(root, 'finalized.json'),
                    JSON.stringify({ datasetDescription: { Name: 42 } }),
                    'utf8'
                );
                expect(() => getDatasetName(root)).toThrow('datasetDescription.Name not found');
            });
        });

        it('throws when finalized.json is not valid JSON', () => {
            withTempDir('gdn-bad-json', (root) => {
                fs.writeFileSync(path.join(root, 'finalized.json'), '{not json', 'utf8');
                expect(() => getDatasetName(root)).toThrow(SyntaxError);
            });
        });

        it('logs and calls process.exit(1) when finalized.json is missing', () => {
            const exitSpy = jest.spyOn(process, 'exit').mockImplementation(((code?: string | number | null) => {
                throw new Error(`exit:${code}`);
            }) as (code?: string | number | null | undefined) => never);
            const errSpy = jest.spyOn(console, 'error').mockImplementation(jest.fn());
            try {
                const ghost = path.join(os.tmpdir(), `ezbids-finalized-missing-${Date.now()}`);
                expect(() => getDatasetName(ghost)).toThrow('exit:1');
                expect(errSpy).toHaveBeenCalledWith(expect.stringContaining('finalized.json not found'));
            } finally {
                exitSpy.mockRestore();
                errSpy.mockRestore();
            }
        });
    });
});

describe('telemetryUrl (master #182: telemetry off by default)', () => {
    it('is off when EZBIDS_TELEMETRY_URL is unset or blank', () => {
        expect(telemetryUrl({})).toBeUndefined();
        expect(telemetryUrl({ EZBIDS_TELEMETRY_URL: '  ' })).toBeUndefined();
    });

    it('is on only when EZBIDS_TELEMETRY_URL is set', () => {
        expect(telemetryUrl({ EZBIDS_TELEMETRY_URL: 'http://t.example/telemetry/' })).toBe(
            'http://t.example/telemetry/'
        );
    });

    it('is always off in the desktop app', () => {
        expect(
            telemetryUrl({ IS_ELECTRON: 'true', EZBIDS_TELEMETRY_URL: 'http://t.example/telemetry/' })
        ).toBeUndefined();
    });
});

describe('safeDatasetName (master #160: the dataset name cannot escape <root>/bids)', () => {
    it('keeps a plain name', () => {
        expect(safeDatasetName('My Study')).toBe('My Study');
    });
    it('drops path separators and leading dots', () => {
        expect(safeDatasetName('../../etc/passwd')).toBe('passwd');
        expect(safeDatasetName('a/b/..')).toBe('dataset');
        expect(safeDatasetName('..hidden')).toBe('hidden');
    });
    it('falls back to "dataset"', () => {
        expect(safeDatasetName('')).toBe('dataset');
        expect(safeDatasetName(undefined)).toBe('dataset');
    });

    describe('validateFinalDataset (#276)', () => {
        async function run(withJson: boolean) {
            const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ezbids-validate-'));
            const datasetDir = path.join(root, 'bids', 'My Dataset');
            fs.mkdirSync(datasetDir, { recursive: true });
            fs.writeFileSync(path.join(datasetDir, 'dataset_description.json'), '{}');
            // what preprocess left: the validator's report on the raw upload
            fs.writeFileSync(path.join(root, 'validator.log'), 'QUICK_VALIDATION_FAILED');
            const calls: { asJson: boolean; dir: string; out: string }[] = [];
            const result = await validateFinalDataset(
                root,
                datasetDir,
                async (asJson, dir, out) => {
                    calls.push({ asJson, dir, out });
                    fs.writeFileSync(out, asJson ? '{"issues":{}}' : 'This dataset appears to be BIDS compatible.');
                },
                withJson
            );
            return { root, datasetDir, calls, result };
        }

        it('validates the finished dataset and replaces the upload report shown on the Finalize page', async () => {
            const { root, datasetDir, calls, result } = await run(false);
            try {
                expect(calls).toEqual([{ asJson: false, dir: datasetDir, out: path.join(root, 'validator.log') }]);
                expect(result).toEqual({ logPath: path.join(root, 'validator.log') });
                expect(fs.readFileSync(path.join(root, 'validator.log'), 'utf8')).toContain('BIDS compatible');
            } finally {
                fs.rmSync(root, { recursive: true, force: true });
            }
        });

        it('writes nothing inside the dataset folder, also when the JSON report is wanted', async () => {
            const { root, datasetDir, calls, result } = await run(true);
            try {
                expect(calls.map((c) => c.out)).toEqual([
                    path.join(root, 'validator.log'),
                    path.join(root, 'validator.json'),
                ]);
                expect(result.jsonPath).toBe(path.join(root, 'validator.json'));
                expect(fs.readdirSync(datasetDir)).toEqual(['dataset_description.json']);
            } finally {
                fs.rmSync(root, { recursive: true, force: true });
            }
        });
    });
});
