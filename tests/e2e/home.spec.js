// END-TO-END (UI) TEST: opens the real page in a browser and uses it like a person.
import { test, expect } from "@playwright/test";

test("home page shows the calculator", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("CI Demo Calculator");
  await expect(page.getByRole("heading", { name: "CI Demo Calculator" })).toBeVisible();
});

test("adding 2 and 3 shows 5", async ({ page }) => {
  await page.goto("/");
  await page.fill("#a", "2");
  await page.fill("#b", "3");
  await page.click("#add");
  await expect(page.locator("#result")).toHaveText("Result: 5");
});
