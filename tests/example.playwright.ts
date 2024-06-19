import { expect, test } from "@playwright/test";

// Playwright throws an error if it cant find any tests. 
// Add this example test here for now to avoid this.
test("This example test always passes.", async ({ page }) => {
    expect(true).toBeTruthy();
});

