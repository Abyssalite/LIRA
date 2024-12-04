import { beforeEach, test } from "vitest";
import { writeQueueToFile } from "$lib/cutQueue";
import type { Queue } from "$lib/cutQueue";
import fs from "fs";

beforeEach(() => {
    //remove queue.json from uploads/queueTest/queueSession if it exists
    const queueJsonPath = "uploads/queueTest/queueSession/queue.json";
    fs.rmSync(queueJsonPath, { force: true });
});

test("writeQueueToFile", async () => {
    const queue: Queue = {
        project: "queueTest",
        session: "queueSession",
        queue: [
            {
                action: "cut",
                startTime: 0,
                endTime: 1
            }
        ]
    };
    await writeQueueToFile(queue);
});
