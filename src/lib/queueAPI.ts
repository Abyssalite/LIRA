import { SVELTE_URL } from "$lib/environment";

export interface QueueAction {
    action: string;
    startTime: number;
    endTime: number;
}

const apiBaseUrl = SVELTE_URL + "/api/v1/cutQueue";

export async function addAction(
    project: string,
    session: string,
    wavPath: string,
    action: QueueAction
) {
    const response = await fetch(`${apiBaseUrl}/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project, session, wavPath, action })
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to add action: ${error}`);
    }

    return response.json();
}

export async function clearQueue(project: string, session: string) {
    const response = await fetch(`${apiBaseUrl}/clear`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project, session })
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to clear queue: ${error}`);
    }

    return response.json();
}

export async function removeAction(project: string, session: string, action: QueueAction) {
    const response = await fetch(`${apiBaseUrl}/remove`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project, session, action })
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to remove action: ${error}`);
    }

    return response.json();
}

export async function getQueue(project: string, session: string) {
    const response = await fetch(`${apiBaseUrl}/get`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project, session })
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to fetch queue: ${error}`);
    }

    return response.json();
}

export async function playQueue(project: string, session: string) {
    const response = await fetch(`${apiBaseUrl}/play`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project, session })
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to process queue: ${error}`);
    }

    return response.json();
}
