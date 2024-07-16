import { expect, test, describe, vi, beforeEach } from "vitest";
import { GET } from "../src/routes/api/v1/fileManager/getProjectSettings/+server"; // Adjust the path to the module file containing the GET function
import * as fs from "fs/promises";
import * as path from "path";
import type { RequestEvent } from "@sveltejs/kit";

// Mock the fs module
vi.mock("fs/promises");

// Mock the readFileSync function
vi.mock("fs", () => ({
    readFileSync: vi.fn()
}));

// Helper function to create a mock RequestEvent
function createMockRequestEvent(queryParams: Record<string, string | null>): RequestEvent {
    const url = new URL("http://localhost");
    Object.keys(queryParams).forEach((key) => {
        if (queryParams[key] !== null) {
            url.searchParams.append(key, queryParams[key]!);
        }
    });
    return { url } as RequestEvent;
}

// Sample project data
const mockProjectsObject = {
    projects: {
        "test-project": { id: "1", name: "Test Project" },
        "another-project": { id: "2", name: "Another Project" }
    }
};

// Sample project settings data
const mockProjectSettings = { id: "1", name: "Test Project", settings: { key: "value" } };

// Test cases
describe("GET function tests", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    test("should return project settings when name is provided", async () => {
        (fs.readFile as any).mockResolvedValue(JSON.stringify(mockProjectSettings));

        const event = createMockRequestEvent({ name: "test-project" });
        const response = await GET(event);
        const json = await response.json();

        expect(fs.readFile).toHaveBeenCalledWith(
            path.join("./uploads/", "test-project", "settings.json"),
            "utf-8"
        );
        expect(json).toEqual(mockProjectSettings);
        expect(response.headers.get("content-type")).toBe("application/json");
    });

    test("should return project settings when id is provided", async () => {
        (fs.readFile as any).mockResolvedValue(JSON.stringify(mockProjectSettings));
        (fs.readFileSync as any).mockReturnValue(JSON.stringify(mockProjectsObject));

        const event = createMockRequestEvent({ id: "1" });
        const response = await GET(event);
        const json = await response.json();

        expect(fs.readFile).toHaveBeenCalledWith(
            path.join("./uploads/", "test-project", "settings.json"),
            "utf-8"
        );
        expect(json).toEqual(mockProjectSettings);
        expect(response.headers.get("content-type")).toBe("application/json");
    });

    test("should return an error when neither id nor name is provided", async () => {
        const event = createMockRequestEvent({});
        const response = await GET(event);
        const json = await response.json();

        expect(json.error).toBe("Error processing the request");
        expect(response.headers.get("content-type")).toBe("application/json");
    });

    test("should return an error when incorrect id is provided", async () => {
        (fs.readFileSync as any).mockReturnValue(JSON.stringify(mockProjectsObject));

        const event = createMockRequestEvent({ id: "invalid-id" });
        const response = await GET(event);
        const json = await response.json();

        expect(json.error).toBe("Error processing the request");
        expect(response.headers.get("content-type")).toBe("application/json");
    });

    test("should return an error when incorrect name is provided", async () => {
        (fs.readFile as any).mockRejectedValue(new Error("File not found"));

        const event = createMockRequestEvent({ name: "invalid-name" });
        const response = await GET(event);
        const json = await response.json();

        expect(fs.readFile).toHaveBeenCalledWith(
            path.join("./uploads/", "invalid-name", "settings.json"),
            "utf-8"
        );
        expect(json.error).toBe("Error reading or parsing the file");
        expect(response.headers.get("content-type")).toBe("application/json");
    });
});
