/**
 * Sort the objects (subject / session / acquisition time / path) and give each its position as `idx`.
 *
 * A field map's IntendedFor lists other objects by `idx`. Sorting can move objects (for example when the
 * func/events objects from the Events page are added, which happens after the Series Mapping page has filled
 * IntendedFor), so every IntendedFor entry is moved along with the object it pointed to (#274).
 */

export interface ReindexableObject {
    idx: number;
    IntendedFor?: number[] | null;
    AcquisitionTime?: string;
    _entities: { [key: string]: any };
    items: { path?: string }[];
}

function compareObjects(a: ReindexableObject, b: ReindexableObject): number {
    const asub_id = a._entities.subject;
    const bsub_id = b._entities.subject;
    if (asub_id !== bsub_id) return asub_id.localeCompare(bsub_id);

    const ases_id = a._entities.session;
    const bses_id = b._entities.session;
    if (ases_id !== bses_id) return ases_id.localeCompare(bses_id);

    const aAcqTime = a.AcquisitionTime;
    const bAcqTime = b.AcquisitionTime;
    if (aAcqTime && bAcqTime) {
        return aAcqTime.localeCompare(bAcqTime);
    }

    const apath = a.items[0].path;
    const bpath = b.items[0].path;
    if (apath && bpath && apath !== bpath) return apath.localeCompare(bpath);

    return 0;
}

export function sortAndReindexObjects<T extends ReindexableObject>(objects: T[]): void {
    // remember which object each current idx belongs to (objects added since the last sort have no idx yet)
    const byOldIdx = new Map<number, T>();
    objects.forEach((o) => {
        if (typeof o.idx === 'number' && !byOldIdx.has(o.idx)) byOldIdx.set(o.idx, o);
    });

    objects.sort(compareObjects);
    objects.forEach((o, idx) => {
        o.idx = idx;
    });

    // point IntendedFor at the same objects as before; an entry that matched no object is left as it was
    objects.forEach((o) => {
        if (!Array.isArray(o.IntendedFor)) return;
        o.IntendedFor = o.IntendedFor.map((oldIdx) => {
            const target = byOldIdx.get(oldIdx);
            return target ? target.idx : oldIdx;
        });
    });
}
