import {
    addFileToProject,
    deleteFileFromProject,
    getProjectFileFromSession
} from "$lib/fileManager";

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
            // Check if the file exists and delete it if it does
            await deleteFileFromProject(this.project, this.session, "queue.json");
            // Add the new file
            await addFileToProject(file, this.project, this.session, true);
        } catch (error) {
            console.error("Error saving queue file:", error);
        }
    }

    private compareActions(action1: QueueAction, action2: QueueAction) {
        return (
            action1.action === action2.action &&
            action1.startTime === action2.startTime &&
            action1.endTime === action2.endTime
        );
    }

    async addAction(action: { action: string; startTime: number; endTime: number }) {
        // Check if the action already exists in the queue
        const actionExists = this.queue.some(
            (queueAction) =>
                queueAction.action === action.action &&
                queueAction.startTime === action.startTime &&
                queueAction.endTime === action.endTime
        );

        console.log("actionExists:", actionExists); // Debugging
        console.log("Aktuelle Queue:", this.queue);


        if (!actionExists) {
            this.queue.push(action);
            await this.saveToFile();
            return { queue: this.queue, actionExists: false };
        } else {
            console.log("Action already exists in the queue:", action);
            return { queue: this.queue, actionExists: true };
        }
    }

    public async clear() {
        this.queue = [];
        await this.saveToFile();
    }

    public async removeAction(action: QueueAction) {
        const index = this.queue.findIndex((queueAction) =>
            this.compareActions(queueAction, action)
        );
        console.log("Index:", index);
        if (index !== -1) {
            console.log("Removing action at index:", index);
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
