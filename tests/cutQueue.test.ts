import {  beforeAll, test, assert } from "vitest";
import { Queue } from "$lib/cutQueue";
import type { QueueAction } from "$lib/cutQueue";
import { deleteFileFromProject, init } from "$lib/fileManager";



beforeAll(() => {
    deleteFileFromProject("queueTest", "queue.json", "queueSession");
    init();
    // createNewProject("queueTest");
});

test("writeQueueToFile", async () => {
    const queue = new Queue("queueTest", "queueSession", "test.wav");
    const newAction: QueueAction = {
        action: "cut",
        startTime: 1,
        endTime: 2
    };

    await queue.addAction(newAction);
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
    await queue.addAction(newAction);
    assert(queue.queue.length === 2);
});
