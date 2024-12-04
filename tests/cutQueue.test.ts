import { beforeEach, test } from "vitest";
import { Queue} from "$lib/cutQueue";
import type {  QueueAction } from "$lib/cutQueue";
import fs from "fs";

beforeEach(() => {
    //remove queue.json from uploads/queueTest/queueSession if it exists
    const queueJsonPath = "uploads/queueTest/queueSession/queue.json";
    fs.rmSync(queueJsonPath, { force: true });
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
    const queue = Queue.get("queueTest", "queueTest");

    const newAction: QueueAction = {
        action: "cut",
        startTime: 3,
        endTime: 4
    };

    await queue.addAction(newAction);
    await queue.removeAction(newAction);
    await queue.saveToFile();
    
});
