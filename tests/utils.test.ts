import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { flyAndScale } from "../src/lib/utils";
import { cubicOut } from "svelte/easing";

describe("flyAndScale", () => {
    beforeEach(() => {
        // Mock von getComputedStyle
        global.getComputedStyle = vi.fn().mockImplementation(() => ({
            transform: "none"
        }));
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("returns the correct default configuration", () => {
        const mockElement = {} as HTMLElement;
        const transition = flyAndScale(mockElement);

        expect(transition.duration).toBe(150);
        expect(transition.delay).toBe(0);
        expect(transition.easing).toBe(cubicOut);
    });

    it("applies custom parameters", () => {
        const mockElement = {} as HTMLElement;
        const params = { y: 10, x: 5, start: 0.8, duration: 300 };
        const transition = flyAndScale(mockElement, params);

        expect(transition.duration).toBe(300);
        if (transition.css) {
            expect(transition.css(0, 1)).toContain("translate3d(5px, 10px, 0)");
        }
    });

    it("generates correct CSS during transition", () => {
        const mockElement = {} as HTMLElement;
        const params = { y: 20, x: 10, start: 0.8, duration: 200 };
        const transition = flyAndScale(mockElement, params);

        let cssAtStart = "";
        let cssAtEnd = "";
        if (transition.css) {
            cssAtStart = transition.css(0, 1); // Startwert
            cssAtEnd = transition.css(1, 1); // Endwert
        }

        expect(cssAtStart).toContain("translate3d(10px, 20px, 0)");
        expect(cssAtStart).toContain("scale(0.8)");
        expect(cssAtStart).toContain("opacity:0");

        expect(cssAtEnd).toContain("translate3d(0px, 0px, 0)");
        expect(cssAtEnd).toContain("scale(1)");
        expect(cssAtEnd).toContain("opacity:1");
    });
});
