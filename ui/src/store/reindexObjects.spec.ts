import { sortAndReindexObjects, ReindexableObject } from './reindexObjects';

interface TestObject extends ReindexableObject {
    name: string;
}

function obj(name: string, subject: string, time: string | undefined, path: string): TestObject {
    return {
        name,
        idx: undefined as unknown as number, // as loaded from ezBIDS_core.json: no idx until the first sort
        AcquisitionTime: time,
        _entities: { subject, session: '' },
        items: [{ path }],
    };
}

function names(objects: TestObject[], idxs: number[] | null | undefined): string[] {
    return (idxs ?? []).map((i) => objects.find((o) => o.idx === i)?.name ?? `missing #${i}`);
}

describe('sortAndReindexObjects', () => {
    // the tutorial sample (#274): two subjects, each with a T1, two field maps and BOLD runs
    function sample(): TestObject[] {
        const objects: TestObject[] = [];
        for (const sub of ['01', '02']) {
            objects.push(obj(`${sub}-T1w`, sub, '10:00:01', `sub-${sub}/anat_2.nii.gz`));
            objects.push(obj(`${sub}-fmapAP`, sub, '10:00:02', `sub-${sub}/fmap-SE-AP_3.nii.gz`));
            objects.push(obj(`${sub}-fmapPA`, sub, '10:00:03', `sub-${sub}/fmap-SE-PA_4.nii.gz`));
            objects.push(obj(`${sub}-bart1`, sub, '10:00:04', `sub-${sub}/func_task-bart_run-1_5.nii.gz`));
            objects.push(obj(`${sub}-rest1`, sub, '10:00:05', `sub-${sub}/func_task-rest_run-1_7.nii.gz`));
            objects.push(obj(`${sub}-bart2`, sub, '10:00:06', `sub-${sub}/func_task-bart_run-2_9.nii.gz`));
        }
        return objects;
    }

    it('numbers objects in subject / acquisition order', () => {
        const objects = sample().reverse();
        sortAndReindexObjects(objects);
        expect(objects.map((o) => o.idx)).toEqual(objects.map((_, i) => i));
        expect(objects[0].name).toBe('01-T1w');
        expect(objects[6].name).toBe('02-T1w');
    });

    it('keeps field map IntendedFor on the same runs when events objects are added and the list is re-sorted', () => {
        const objects = sample();
        sortAndReindexObjects(objects);

        // Series Mapping -> Events: IntendedFor is filled with the BOLD runs of each subject
        for (const sub of ['01', '02']) {
            const runs = objects.filter((o) => o.name.startsWith(`${sub}-`) && /bart|rest/.test(o.name));
            for (const fmap of objects.filter((o) => o.name.startsWith(`${sub}-fmap`))) {
                fmap.IntendedFor = runs.map((o) => o.idx);
            }
        }

        // Events page: the task logs become func/events objects (no acquisition time), appended at the end
        objects.push(obj('01-events1', '01', undefined, 'sub-01/task-bart_run-1.csv'));
        objects.push(obj('01-events2', '01', undefined, 'sub-01/task-bart_run-2.csv'));

        // Events -> Dataset Review: sorted again, so sub-02's objects move down by two places
        sortAndReindexObjects(objects);

        const ap = objects.find((o) => o.name === '02-fmapAP')!;
        const pa = objects.find((o) => o.name === '02-fmapPA')!;
        expect(names(objects, ap.IntendedFor)).toEqual(['02-bart1', '02-rest1', '02-bart2']);
        expect(names(objects, pa.IntendedFor)).toEqual(['02-bart1', '02-rest1', '02-bart2']);
        const ap1 = objects.find((o) => o.name === '01-fmapAP')!;
        expect(names(objects, ap1.IntendedFor)).toEqual(['01-bart1', '01-rest1', '01-bart2']);
    });

    it('leaves IntendedFor entries that match no object, and null IntendedFor, as they were', () => {
        const objects = sample();
        objects[1].IntendedFor = [7]; // set before any object had an idx (e.g. from an uploaded BIDS dataset)
        objects[2].IntendedFor = null;
        sortAndReindexObjects(objects);
        expect(objects.find((o) => o.name === '01-fmapAP')!.IntendedFor).toEqual([7]);
        expect(objects.find((o) => o.name === '01-fmapPA')!.IntendedFor).toBeNull();
    });
});
