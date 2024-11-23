import { SVELTE_URL } from "$lib/environment";
import type { comments } from "$lib/components/HoverErrorMarkers/types";

export async function getComments(project: string, session: string): Promise<comments> {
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

export async function getCommentByID(
    project: string,
    session: string,
    id: number
): Promise<string> {
    try {
        const response = await fetch(
            `/api/v1/errorManager/getCommentByID?path=${project + "/" + session}&id=${id}`,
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

export async function addComment(
    project: string,
    session: string,
    ID: number,
    comment: string
): Promise<void> {
    try {
        const url = `${SVELTE_URL}/api/v1/errorManager/addComment`;
        const response = await fetch(url, {
            method: "POST",
            headers: { contentType: "application/json" },
            body: JSON.stringify({ project: project + "/" + session, ID: ID, comment: comment })
        });
        if (!response.ok) throw new Error("Network response was not ok");
    } catch (error) {
        const errorString = error as string;
        throw new Error(`Error loading JSON data: ` + errorString);
    }
}
