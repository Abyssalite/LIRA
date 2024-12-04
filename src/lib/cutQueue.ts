import { addFileToProject, getProjectFileFromSession } from "$lib/fileManager";

export interface QueueAction {
    action: string;
    startTime: number;
    endTime: number;
}

export class Queue {
    wavPath: string;
    project: string;
    session: string;
    queue: QueueAction[];

    constructor(project: string, session: string, wavPath: string, queue: QueueAction[] = []) {
        this.wavPath = wavPath;
        this.project = project;
        this.session = session;
        this.queue = queue;
    }

    private async saveToFile() {
        const queueJson = JSON.stringify(this);
        const file = new File([queueJson], "queue.json", { type: "application/json" });
        try {
            await addFileToProject(file, this.project, this.session, true);
        } catch {
            return;
            //probably file already exists so its fine
        }
    }

    public async addAction(action: QueueAction) {
        this.queue.push(action);
        await this.saveToFile();
    }

    public async clear() {
        this.queue = [];
        await this.saveToFile();
    }

    public async removeAction(action: QueueAction) {
        const index = this.queue.findIndex((queueAction) => queueAction === action);
        if (index !== -1) {
            this.queue.splice(index, 1);
            await this.saveToFile();
        }
    }

    public static get(project: string, session: string): Queue {
        try {
            const responseBuffer = getProjectFileFromSession(project, session, "queue.json");
            const queueJson = JSON.parse(responseBuffer.toString()) as Queue;
            return new Queue(
                queueJson.project,
                queueJson.session,
                queueJson.wavPath,
                queueJson.queue
            );
        } catch (error) {
            console.error("Error reading queue file:", error);
            return new Queue(project, session, "");
        }
    }
}
