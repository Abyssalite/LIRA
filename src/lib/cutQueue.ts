import { addFileToProject, getProjectFile } from "$lib/fileManager";

export interface QueueAction {
    action: string;
    startTime: number;
    endTime: number;
}

export class Queue {
    project: string;
    session: string;
    queue: QueueAction[];

    constructor(project: string, session: string, queue: QueueAction[] = []) {
        this.project = project;
        this.session = session;
        this.queue = queue;
    }

    private async writeQueueToFile() {
        const queueJson = JSON.stringify(this);
        const file = new File([queueJson], "queue.json", { type: "application/json" });
        await addFileToProject(file, this.project, this.session);
    }

    public async addActionToQueue(action: QueueAction) {
        this.queue.push(action);
        await this.writeQueueToFile();
    }

    public async clearQueue() {
        this.queue = [];
        await this.writeQueueToFile();
    }

    public async removeActionFromQueue(action: QueueAction) {
        const index = this.queue.findIndex((queueAction) => queueAction === action);
        if (index !== -1) {
            this.queue.splice(index, 1);
            await this.writeQueueToFile();
        }
    }

    public static getQueue(project: string, session: string): Queue {
        try {
            const responseBuffer = getProjectFile(project, session, "queue.json");
            const queueJson = JSON.parse(responseBuffer.toString());
            return new Queue(project, session, queueJson.queue);
        } catch (error) {
            console.error("Error reading queue file:", error);
            return new Queue(project, session);
        }
    }
}
