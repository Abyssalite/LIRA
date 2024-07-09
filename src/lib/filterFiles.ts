/**
 * Filters out specific keys from the files object.
 * @param files - The object containing files.
 * @param keysToRemove - The keys to be removed from the files object.
 * @returns The filtered files object.
 */
export const filterFiles = (
    files: Record<string, string[]>,
    keysToRemove: string[]
): Record<string, string[]> => {
    return Object.keys(files)
        .filter((key) => !keysToRemove.includes(key))
        .reduce(
            (obj, key) => {
                obj[key] = files[key];
                return obj;
            },
            {} as Record<string, string[]>
        );
};
