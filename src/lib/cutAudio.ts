/* eslint-disable @typescript-eslint/no-unused-vars */
//pulls wav datei out of the project that is mentioned in Queue
//pulls the queue actions out of the queue
//iterates over the queue actions
//saves the cut audio file in the project

import { Queue } from "$lib/cutQueue";
import type { QueueAction } from "$lib/cutQueue";

export function cutAudio(queue: Queue) {
    const project = queue.project;
    const session = queue.session;
    const queueActions = queue.queue;
    const projectFile = queue.wavPath;
    let counter = 0;
    counter += 1;

    // create duplicate of file

    for (const queueAction of queueActions) {
        // cut from start-counter to end-counter
        // counter += end-start (lännge des cuts wird auf counter addierd)
    }

    // save the cut audio file in the project
}
