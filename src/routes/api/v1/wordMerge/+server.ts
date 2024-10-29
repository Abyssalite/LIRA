import type { RequestHandler } from "@sveltejs/kit";
import { wordMerge } from "$lib/wordMerge";

export const GET: RequestHandler = () => {
    const sptText =
        "Das Ziel war es als outdoor influencer möglichst schnell voran zu kommen, " +
        "um zu dem Drop off Punkt zu gelangen, damit sich alle kindheits fantasien oh warte mal" +
        " das muss ich nochmal sagen damit sich alle kindheits fantasien erfüllen";
    const buchText =
        "Das Ziel war es als Outdoorinfluencer möglichst schnell voranzukommen," +
        " um zu dem Drop-off-Punkt zu gelangen, damit sich alle Kindheitsfantasien erfüllen";
    const startTime = process.hrtime.bigint();
    const result = wordMerge(sptText, buchText);
    const endTime = process.hrtime.bigint();
    return new Response(result + " \n" + Number(endTime - startTime) / 1e3, {
        headers: {
            "Content-Type": "text/plain;  charset=utf-8"
        }
    });
};
