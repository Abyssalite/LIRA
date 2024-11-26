import { SVELTE_URL } from "$lib/environment";
import type { comments } from "$lib/components/HoverErrorMarkers/types";

export async function getComments(
    project: string,
    session: string
): Promise<{ Comments: comments[] }> {
    try {
        const response = await fetch(
            `/api/v1/errorManager/getComments?path=${project + "/" + session}`,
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

export async function getCommentByID(
    project: string,
    session: string,
    ID: string
): Promise<{ success: boolean; comment: string; isCommented: boolean }> {
    try {
        const response = await fetch(
            `/api/v1/errorManager/getCommentByID?path=${project + "/" + session}&id=${ID}`,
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

export async function removeWordByID(
    project: string,
    session: string,
    ID: string
): Promise<{ success: boolean }> {
    try {
        const url = `${SVELTE_URL}/api/v1/errorManager/removeWordByID`;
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
        throw new Error("An error occurred while remove the word. " + errorString);
    }
}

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
