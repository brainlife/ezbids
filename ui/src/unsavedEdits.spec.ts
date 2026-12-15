import { hasUnsavedEdits } from './unsavedEdits';

describe('hasUnsavedEdits (#277: warn before the tab is closed or reloaded)', () => {
    const analyzed = { pre_finish_date: '2026-12-08T10:00:00Z' };

    it('is true on the mapping pages once the upload is analysed and Finalize has not started', () => {
        for (const page of ['description', 'subject', 'seriespage', 'event', 'object', 'deface', 'participant']) {
            expect(hasUnsavedEdits(page, analyzed, false)).toBe(true);
        }
        // the Finalize page before its Finalize button is pressed
        expect(hasUnsavedEdits('finalize', analyzed, false)).toBe(true);
    });

    it('is false before analysis, on the upload and feedback pages, and once Finalize has started', () => {
        expect(hasUnsavedEdits('subject', { pre_finish_date: undefined }, false)).toBe(false);
        expect(hasUnsavedEdits('subject', null, false)).toBe(false);
        expect(hasUnsavedEdits('upload', analyzed, false)).toBe(false);
        expect(hasUnsavedEdits('feedback', analyzed, false)).toBe(false);
        expect(hasUnsavedEdits('finalize', { ...analyzed, finalize_begin_date: '2026-12-08T11:00:00Z' }, false)).toBe(
            false
        );
    });

    it('is false in the desktop app, where a beforeunload handler would block closing the window without asking', () => {
        expect(hasUnsavedEdits('seriespage', analyzed, true)).toBe(false);
    });
});
