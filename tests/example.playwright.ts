import { expect, test } from "@playwright/test";

// Playwright throws an error if it cant find any tests. 
// Add this example test here for now to avoid this.

test("This example test always passes.", () => { // removed  {page} as param - no unused params
    expect(true).toBeTruthy();
});

