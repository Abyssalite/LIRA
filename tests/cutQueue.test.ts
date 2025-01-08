import { beforeAll, test, assert } from "vitest";
import { Queue } from "$lib/cutQueue";
import type { QueueAction } from "$lib/cutQueue";
import { cutAudio } from "$lib/cutAudio";
import { init } from "$lib/fileManager";
import path from "path";

import { addAction, clearQueue, getQueue, removeAction } from "$lib/queueAPI";

beforeAll(() => {
    // deleteFileFromProject("queueTest", "queue.json", "queueSession");
    init();
    // createNewProject("queueTest");
});

const action12: QueueAction = {
    action: "cut",
    startTime: 1,
    endTime: 2
};

const action34: QueueAction = {
    action: "cut",
    startTime: 3,
    endTime: 4
};

const action2535: QueueAction = {
    action: "cut",
    startTime: 25,
    endTime: 35
};

const action010: QueueAction = {
    action: "cut",
    startTime: 0,
    endTime: 10
};

const filepath = path.join(__dirname, "data", "CantinaBand60.wav");

test("writeQueueToFile", async () => {
    const queue = new Queue("queueTest", "queueSession", filepath);
    await queue.addAction(action12);
});



test("cutAudio", async () => {
    const queue = Queue.get("queueTest", "queueSession");
    await queue.clear();
    await queue.addAction(action010);
    await cutAudio(queue);
});

//queueAPI-test
test("clearQueue", async () => {
    await clearQueue("queueTest", "queueSession");
});
test("addAction", async () => {
    await addAction("queueTest", "queueSession", filepath, action12);
});

test("removeAction", async () => {
    await clearQueue("queueTest", "queueSession");
    await addAction("queueTest", "queueSession", filepath, action12);
    await removeAction("queueTest", "queueSession", action12);
});

test("getQueue", async () => {
    await clearQueue("queueTest", "queueSession");
    await addAction("queueTest", "queueSession", filepath, action12);
    await addAction("queueTest", "queueSession", filepath, action34);
    await addAction("queueTest", "queueSession", filepath, action2535);
    const queueArray = await getQueue("queueTest", "queueSession");
    assert(queueArray.queue.length === 3);
});
