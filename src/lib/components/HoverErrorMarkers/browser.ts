import { SVELTE_URL } from "$lib/environment";

/**
 * initialize comments dictionary.
 *
 * @param filePath - The path of the project.
 * @throws If an error occurs during the getting process.
 */
export async function initComments(
    filePath: string
): Promise<{ success: boolean; message: string }> {
    try {
        const response = await fetch(
            `${SVELTE_URL}/api/v1/errorManager/initComment?path=${filePath}`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message);
        }
        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while initialize comment. " + errorString);
    }
}

/**
 * Add a new comment with to the given word error.
 *
 * @param filePath - The path of the project.
 * @param ID - The ID of the word to be comment.
 * @param comment - The comment to add.
 * @throws If an error occurs during the adding process.
 */
export async function addCommentByID(
    filePath: string,
    ID: string,
    comment: string
): Promise<{ success: boolean; message: string }> {
    try {
        const url = `${SVELTE_URL}/api/v1/errorManager/addCommentByID`;
        const response = await fetch(url, {
            method: "POST",
            headers: { contentType: "application/json" },
            body: JSON.stringify({ project: filePath, ID: ID, comment: comment })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message);
        }
        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error(`Error loading JSON data: ` + errorString);
    }
}

/**
 * Get a comment by a given ID .
 *
 * @param filePath - The path of the project.
 * @param ID - The ID of the word to get comment.
 * @returns The comment of the given ID.
 * @throws If an error occurs during the getting process.
 */
export async function getCommentByID(
    filePath: string,
    ID: string
): Promise<{ success: boolean; message: string; comment: string }> {
    try {
        const response = await fetch(
            `${SVELTE_URL}/api/v1/errorManager/getCommentByID?path=${encodeURIComponent(
                filePath
            )}&id=${ID}`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message);
        }
        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while getting comment. " + errorString);
    }
}

/**
 * Remove a word by a given ID .
 *
 * @param filePath - The path of the project.
 * @param ID - The ID of the word to be remove.
 * @throws If an error occurs during the removal process.
 */
export async function removeWordByID(
    filePath: string,
    ID: string,
    location: string
): Promise<{ success: boolean; message: string }> {
    try {
        const url = `${SVELTE_URL}/api/v1/errorManager/removeWordByID`;
        const response = await fetch(url, {
            method: "POST",
            headers: { contentType: "application/json" },
            body: JSON.stringify({ project: filePath, ID: ID, location: location })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message);
        }
        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while remove the word. " + errorString);
    }
}

/**
 * Remove a comment by a given ID .
 *
 * @param filePath - The path of the project.
 * @param ID - The ID of the comment to be remove.
 * @throws If an error occurs during the removal process.
 */
export async function removeCommentByID(
    filePath: string,
    ID: string
): Promise<{ success: boolean; message: string }> {
    try {
        const url = `${SVELTE_URL}/api/v1/errorManager/removeCommentByID`;
        const response = await fetch(url, {
            method: "DELETE",
            headers: { contentType: "application/json" },
            body: JSON.stringify({ project: filePath, ID: ID })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message);
        }
        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while remove the comment. " + errorString);
    }
}
