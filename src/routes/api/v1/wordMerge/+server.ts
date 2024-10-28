import type { RequestHandler } from "@sveltejs/kit";
import { wordMerge } from "$lib/wordMerge";



export const GET: RequestHandler = async () => {
    const sptText = "Das Ziel war es als outdoor influencer möglichst schnell voran zu kommen";
    const buchText = "Das Ziel war es als Outdoor-Influencer möglichst schnell voranzukommen";

    const result = wordMerge(sptText, buchText);

    return new Response(result, {
        headers: {
            "Content-Type": "text/plain"
        }
    });
};