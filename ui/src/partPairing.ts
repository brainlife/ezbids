export interface PairableObject {
    idx: number;
    ModifiedSeriesNumber: string;
    _type: string;
    _entities: any;
}

/**
 * Find the magnitude (or real) image that a multi-echo phase (or imag) image belongs to: same type and echo,
 * from the same series or the one just before it. ModifiedSeriesNumber is zero padded ("05"), so it has to be
 * compared as a number. Uploads without a SeriesNumber all have "00"; the closest earlier image is used then.
 */
export function findPartCounterpart<T extends PairableObject>(
    o: T,
    candidates: T[],
    part: 'mag' | 'real'
): T | undefined {
    const seriesGap = (e: T) => Number(o.ModifiedSeriesNumber) - Number(e.ModifiedSeriesNumber);
    const matches = candidates.filter(
        (e) =>
            e._type === o._type &&
            e._entities.part === part &&
            e._entities.echo === o._entities.echo &&
            [0, 1].includes(seriesGap(e))
    );

    // same series first, then images before this one, then the closest
    return matches.sort(
        (a, b) =>
            seriesGap(a) - seriesGap(b) ||
            Number(a.idx > o.idx) - Number(b.idx > o.idx) ||
            Math.abs(o.idx - a.idx) - Math.abs(o.idx - b.idx)
    )[0];
}
