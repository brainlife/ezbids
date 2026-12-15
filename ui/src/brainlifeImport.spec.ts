import { brainlifeImportUrl, DEFAULT_BRAINLIFE_IMPORT_URL } from './brainlifeImport';

describe('brainlifeImportUrl (#278)', () => {
    it('defaults to the brainlife.io projects page that imports the session (unchanged behaviour)', () => {
        expect(DEFAULT_BRAINLIFE_IMPORT_URL).toBe('https://brainlife.io/projects#ezbids={session}');
        expect(brainlifeImportUrl('abc123')).toBe('https://brainlife.io/projects#ezbids=abc123');
        expect(brainlifeImportUrl('abc123', 'DWI')).toBe('https://brainlife.io/projects#ezbids=abc123&pipeline=DWI');
    });

    it('uses the deployment setting (BRAINLIFE_IMPORT_URL) when it is set', () => {
        const t = 'https://connects.brainlife.io/import/ezbids?session={session}';
        expect(brainlifeImportUrl('abc123', undefined, t)).toBe(
            'https://connects.brainlife.io/import/ezbids?session=abc123'
        );
        expect(brainlifeImportUrl('abc123', 'DWI', t)).toBe(
            'https://connects.brainlife.io/import/ezbids?session=abc123&pipeline=DWI'
        );
    });

    it('falls back to the default when the setting is empty or has no {session} placeholder', () => {
        expect(brainlifeImportUrl('abc123', undefined, '  ')).toBe('https://brainlife.io/projects#ezbids=abc123');
        expect(brainlifeImportUrl('abc123', undefined, 'https://example.org/import')).toBe(
            'https://brainlife.io/projects#ezbids=abc123'
        );
    });

    it('escapes the session id', () => {
        expect(brainlifeImportUrl('a&b')).toBe('https://brainlife.io/projects#ezbids=a%26b');
    });
});
