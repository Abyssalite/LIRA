import { addFileToProject } from "$lib/fileManager";

interface QueueAction {
    action: string;
    startTime: number;
    endTime: number;
}

export interface Queue {
    project: string;
    session: string;
    queue: QueueAction[];
}

export async function writeQueueToFile(queue: Queue) {
    const queueJson = JSON.stringify(queue);
    const project = queue.project;
    const session = queue.session;
    const file = new File([queueJson], "queue.json", { type: "application/json" });
    await addFileToProject(file, project, session);
}

export async function addActionToQueue(queue: Queue, action: QueueAction) {
    queue.queue.push(action);
    await writeQueueToFile(queue);
}
