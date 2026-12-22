import { findPartCounterpart, PairableObject } from './partPairing';

function obj(idx: number, series: string, part: string, echo: string): PairableObject {
    return { idx, ModifiedSeriesNumber: series, _type: 'anat/MEGRE', _entities: { part, echo } };
}

describe('findPartCounterpart (#138: phase images of multi-echo data)', () => {
    it('pairs phase with the magnitude of the preceding series when series numbers are zero padded', () => {
        const mag = [obj(0, '05', 'mag', '1'), obj(1, '05', 'mag', '2')];
        const phase = [obj(2, '06', 'phase', '1'), obj(3, '06', 'phase', '2')];
        const all = [...mag, ...phase];
        expect(findPartCounterpart(phase[0], all, 'mag')).toBe(mag[0]);
        expect(findPartCounterpart(phase[1], all, 'mag')).toBe(mag[1]);
    });

    it('pairs across the step from one to two digits', () => {
        const mag = obj(0, '09', 'mag', '1');
        const phase = obj(1, '10', 'phase', '1');
        expect(findPartCounterpart(phase, [mag, phase], 'mag')).toBe(mag);
    });

    it('pairs magnitude and phase that share one series, or have no series number (NIfTI uploads)', () => {
        for (const series of ['07', '00']) {
            const mag = obj(0, series, 'mag', '1');
            const phase = obj(1, series, 'phase', '1');
            expect(findPartCounterpart(phase, [mag, phase], 'mag')).toBe(mag);
        }
    });

    it('keeps repeated runs apart', () => {
        const all = [
            obj(0, '05', 'mag', '1'),
            obj(1, '06', 'phase', '1'),
            obj(2, '07', 'mag', '1'),
            obj(3, '08', 'phase', '1'),
        ];
        expect(findPartCounterpart(all[1], all, 'mag')).toBe(all[0]);
        expect(findPartCounterpart(all[3], all, 'mag')).toBe(all[2]);
    });

    it('uses the closest earlier magnitude when repeated runs have no series numbers', () => {
        const all = [
            obj(0, '00', 'mag', '1'),
            obj(1, '00', 'phase', '1'),
            obj(2, '00', 'mag', '1'),
            obj(3, '00', 'phase', '1'),
        ];
        expect(findPartCounterpart(all[1], all, 'mag')).toBe(all[0]);
        expect(findPartCounterpart(all[3], all, 'mag')).toBe(all[2]);
    });

    it('pairs imag with real', () => {
        const real = obj(0, '03', 'real', '1');
        const imag = obj(1, '04', 'imag', '1');
        expect(findPartCounterpart(imag, [real, imag], 'real')).toBe(real);
    });

    it('finds nothing for another echo, another type or a series further away', () => {
        const phase = obj(3, '09', 'phase', '1');
        const otherType = { ...obj(0, '08', 'mag', '1'), _type: 'anat/T2starw' };
        const all = [otherType, obj(1, '08', 'mag', '2'), obj(2, '05', 'mag', '1'), phase];
        expect(findPartCounterpart(phase, all, 'mag')).toBeUndefined();
    });
});
