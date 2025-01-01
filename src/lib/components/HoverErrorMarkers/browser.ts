import { SVELTE_URL } from "$lib/environment";
import type { Comments } from "$lib/components/HoverErrorMarkers/types";

/**
 * Get all comments .
 *
 * @param project - The name of the project.
 * @param session - The name of the session.
 * @returns The array of all comments.
 * @throws If an error occurs during the getting process.
 */
export async function getComments(
    project: string,
    session: string
): Promise<{ Comments: Comments[] }> {
    try {
        const path = `${project}/${session}`;
        const response = await fetch(
            `${SVELTE_URL}/api/v1/errorManager/getComments?path=${encodeURIComponent(path)}`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );
        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while getting comments. " + errorString);
    }
}

/**
 * Add a new comment with to the given word error.
 *
 * @param project - The name of the project.
 * @param session - The name of the session.
 * @param ID - The ID of the word to be comment.
 * @param comment - The comment to add.
 * @throws If an error occurs during the adding process.
 */
export async function addComment(
    project: string,
    session: string,
    ID: string,
    comment: string
): Promise<{ success: boolean }> {
    try {
        const url = `${SVELTE_URL}/api/v1/errorManager/addComment`;
        const response = await fetch(url, {
            method: "PUT",
            headers: { contentType: "application/json" },
            body: JSON.stringify({ project: project + "/" + session, ID: ID, comment: comment })
        });
        if (!response.ok) throw new Error("Network response was not ok");
        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error(`Error loading JSON data: ` + errorString);
    }
}

/**
 * Get a comment by a given ID .
 *
 * @param project - The name of the project.
 * @param session - The name of the session.
 * @param ID - The ID of the word to get comment.
 * @returns The comment of the given ID.
 * @throws If an error occurs during the getting process.
 */
export async function getCommentByID(
    project: string,
    session: string,
    ID: string
): Promise<{ success: boolean; comment: string; isCommented: boolean }> {
    try {
        const path = `${project}/${session}`;
        const response = await fetch(
            `${SVELTE_URL}/api/v1/errorManager/getCommentByID?path=${encodeURIComponent(
                path
            )}&id=${ID}`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );
        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while getting comment. " + errorString);
    }
}

/**
 * Edit a comment by a given ID .
 *
 * @param project - The name of the project.
 * @param session - The name of the session.
 * @param ID - The ID of the word to egit comment.
 * @param comment - The comment to edit.
 * @throws If an error occurs during the editting process.
 */
export async function editCommentByID(
    project: string,
    session: string,
    ID: string,
    comment: string
): Promise<{ success: boolean }> {
    try {
        const url = `${SVELTE_URL}/api/v1/errorManager/editCommentByID`;
        const response = await fetch(url, {
            method: "PATCH",
            headers: { contentType: "application/json" },
            body: JSON.stringify({ project: project + "/" + session, ID: ID, comment: comment })
        });

        if (!response.ok) {
            throw new Error(response.statusText);
        }

        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while editing the comment. " + errorString);
    }
}

/**
 * Remove a word by a given ID .
 *
 * @param project - The name of the project.
 * @param session - The name of the session.
 * @param ID - The ID of the word to be remove.
 * @throws If an error occurs during the removal process.
 */
export async function removeWordByID(
    project: string,
    session: string,
    ID: string,
    location: string
): Promise<{ success: boolean }> {
    try {
        const url = `${SVELTE_URL}/api/v1/errorManager/removeWordByID`;
        const response = await fetch(url, {
            method: "DELETE",
            headers: { contentType: "application/json" },
            body: JSON.stringify({ project: project + "/" + session, ID: ID, location: location })
        });

        if (!response.ok) {
            throw new Error(response.statusText);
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
 * @param project - The name of the project.
 * @param session - The name of the session.
 * @param ID - The ID of the comment to be remove.
 * @throws If an error occurs during the removal process.
 */
export async function removeCommentByID(
    project: string,
    session: string,
    ID: string
): Promise<{ success: boolean }> {
    try {
        const url = `${SVELTE_URL}/api/v1/errorManager/removeCommentByID`;
        const response = await fetch(url, {
            method: "DELETE",
            headers: { contentType: "application/json" },
            body: JSON.stringify({ project: project + "/" + session, ID: ID })
        });

        if (!response.ok) {
            throw new Error(response.statusText);
        }

        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while remove the comment. " + errorString);
    }
}
