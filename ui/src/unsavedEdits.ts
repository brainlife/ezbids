/**
 * Edits made on the mapping pages live only in this browser tab until Finalize sends them to the server, so a
 * closed or reloaded tab loses them and the session reopens at the first page (#277). BaseConvertPage asks the
 * browser to confirm leaving while this returns true.
 */
export interface SessionDates {
    pre_finish_date?: unknown;
    finalize_begin_date?: unknown;
}

const PAGES_WITHOUT_EDITS = ['upload', 'feedback'];

export function hasUnsavedEdits(page: string, session: SessionDates | null | undefined, isElectron: boolean): boolean {
    // Electron does not show the browser's "leave site?" prompt: a beforeunload handler would silently block closing
    if (isElectron) return false;
    if (!session || !session.pre_finish_date) return false; // nothing to edit until the upload is analysed
    if (session.finalize_begin_date) return false; // Finalize has sent the edits to the server
    return !PAGES_WITHOUT_EDITS.includes(page);
}
