import {cutAudio} from "$lib/cutAudio";
import {Queue} from "$lib/cutQueue";
import fs from "fs/promises";

export async function processQueue(
    project : string,
    session : string
): Promise <void> {
    try {
        //load the queue for the project, session
        const queue = Queue.get(project, session);
        if (!queue) {
            throw new Error("queue could not be loaded");
        }


        
    } catch (error) {
        console.error("Error while processing queue for project: ${project}, session: ${session}");
    }



};