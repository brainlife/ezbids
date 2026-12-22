import { uploadPath } from './uploadPath';

describe('uploadPath', () => {
    it('keeps the folder structure of a chosen folder', () => {
        const file = { name: 'raw.fif', webkitRelativePath: 'study/sub-01/raw.fif' };
        expect(uploadPath(file)).toBe('study/sub-01/raw.fif');
    });

    it('is the file name for files chosen one by one (#148: MEG .fif files)', () => {
        expect(uploadPath({ name: 'raw.fif', webkitRelativePath: '' })).toBe('raw.fif');
    });
});
