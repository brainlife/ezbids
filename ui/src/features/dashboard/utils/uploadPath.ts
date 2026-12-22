/**
 * Path of a chosen file inside the upload: relative to the chosen folder, or only the file name when single
 * files were chosen (webkitRelativePath is empty then), as for single files that are dropped.
 */
export function uploadPath(file: Pick<File, 'name' | 'webkitRelativePath'>): string {
    return file.webkitRelativePath || file.name;
}
