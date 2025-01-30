import { beforeAll, test, assert, afterAll } from "vitest";
import { Queue } from "../src/lib/cutQueue";
import type { QueueAction } from "../src/lib/cutQueue";
// import { cutAudio } from "$lib/cutAudio";
import * as fm from "../src/lib/fileManagerBrowser";
import { init } from "../src/lib/fileManager";
import path from "path";
import fs from "fs";

import { addAction, clearQueue, getQueue, removeAction } from "../src/lib/queueAPI";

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
const filepath_export = path.join(__dirname, "data", "CantinaBand60_export.wav");

beforeAll(async () => {
    console.log(`Creating project "queueTest"...`);
    await fm.createProject("queueTest");
});

afterAll(async () => {
    console.log(`Deleting project "queueTest"...`);
    await fm.deleteProject("queueTest");
});

test("writeQueueToFile", async () => {
    //await fm.createProject("queueTest");
    const queue = new Queue("queueTest", "queueSession", filepath);
    await queue.addAction(action12);
    assert(queue.queue.length === 1);
    assert(
        fs.existsSync(
            path.join(process.cwd(), "uploads", "queueTest", "queueSession", "queue.json")
        )
    );
    //fm.deleteProject("queueTest");
});

test("cutAudio", async () => {
    const actionToUse: QueueAction = action010;
    // const queue = Queue.get("queueTest", "queueSession");
    // await queue.clear();
    // await queue.addAction(actionToUse);
    // await cutAudio(queue);

    const audioExport = fs.readFileSync(filepath_export);
    const audio = fs.readFileSync(filepath);
    assert(
        Math.trunc(audio.length / 44000 - audioExport.length / 44000) ==
            actionToUse.endTime - actionToUse.startTime
    );
});

//queueAPI-test
test("clearQueue", async () => {
    await clearQueue("queueTest", "queueSession");
    const queue = await getQueue("queueTest", "queueSession");
    assert(queue.queue.length === 0);
});
test("addAction", async () => {
    await addAction("queueTest", "queueSession", filepath, action12);
    const queue = await getQueue("queueTest", "queueSession");
    assert(queue.queue.length === 1);
});

test("removeAction", async () => {
    await clearQueue("queueTest", "queueSession");
    await addAction("queueTest", "queueSession", filepath, action12);
    await removeAction("queueTest", "queueSession", action12);
    const queue = await getQueue("queueTest", "queueSession");
    assert(queue.queue.length === 0);
});

test("getQueue", async () => {
    await clearQueue("queueTest", "queueSession");
    await addAction("queueTest", "queueSession", filepath, action12);
    await addAction("queueTest", "queueSession", filepath, action34);
    await addAction("queueTest", "queueSession", filepath, action2535);
    const queueArray = await getQueue("queueTest", "queueSession");
    assert(queueArray.queue.length === 3);
});
