import { afterAll, beforeAll, test } from "vitest";
import { Queue } from "$lib/cutQueue";
import type { QueueAction } from "$lib/cutQueue";
import { deleteFileFromProject, init, createNewProject } from "$lib/fileManager";

afterAll(() => {
    //remove queue.json from uploads/queueTest/queueSession if it exists
    deleteFileFromProject("queueTest", "queue.json", "queueSession");
});

beforeAll(() => {
    init();
    // createNewProject("queueTest");

});

test("writeQueueToFile", async () => {
    const queue = new Queue("queueTest", "queueSession");
    const newAction: QueueAction = {
        action: "cut",
        startTime: 1,
        endTime: 2
    };

    await queue.addAction(newAction);
    await queue.saveToFile();
});

test("getQueue", async () => {
    const queue = Queue.get("queueTest", "queueSession");

    const newAction: QueueAction = {
        action: "cut",
        startTime: 3,
        endTime: 4
    };

    await queue.addAction(newAction);
    await queue.removeAction(newAction);
    await queue.saveToFile();
});
