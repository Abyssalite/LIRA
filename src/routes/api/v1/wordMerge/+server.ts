import type { RequestHandler } from "@sveltejs/kit";
import { wordMerge } from "$lib/wordMerge";



export const GET: RequestHandler =  () => {
    // eslint-disable-next-line @stylistic/max-len
    const sptText = "Das Ziel war es als outdoor influencer möglichst schnell voran zu kommen, um zu dem drop off punkt zu gelangen, damit sich alle kindheits fantasien erfüllen";
    // eslint-disable-next-line @stylistic/max-len
    const buchText = "Das Ziel war es als Outdoor-Influencer möglichst schnell voranzukommen, um zu dem Drop-off-Punkt zu gelangen, damit sich alle Kindheitsfantasien erfüllen";

    const result = wordMerge(sptText, buchText);

    return new Response(result, {
        headers: {
            "Content-Type": "text/plain"
        }
    });
};