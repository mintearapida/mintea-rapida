import chromium from "@sparticuz/chromium";
import { chromium as playwright } from "playwright-core";
import assert from "node:assert/strict";
const browser = await playwright.launch({
  args: chromium.args,
  executablePath: await chromium.executablePath(),
});
try {
  const page = await browser.newPage({
    baseURL: process.env.BASE_URL || "http://localhost:3000",
  });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  await page.goto("/");
  await page.locator(".launch").waitFor();
  for (const width of [1440, 390, 768, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `/tmp/mr-${width}.jpg`, fullPage: true });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await page.setViewportSize({ width: 1250, height: 860 });
  await page.locator(".free-games button").first().click();
  await page.locator(".level-btn").first().waitFor();
  await page.goBack();
  await page.locator(".launch").click();
  await page.waitForURL("**/provocarea-zilei");
  for (let i = 0; i < 5; i++) {
    await page.locator('[data-answer="0"]:enabled').click();
    await page.waitForTimeout(950);
  }
  await page.getByText("Rezultat salvat!", { exact: false }).waitFor();
  await page.goto("/");
  await page.getByText("Rezultatul tău:", { exact: false }).waitFor();
  console.log((await page.locator("main").innerText()).slice(0, 180));
  for (const route of [
    "jocuri",
    "teste",
    "cursuri",
    "test-citire",
    "clasament",
    "progres",
  ]) {
    await page.goto("/" + route);
    await page.locator("main button").first().waitFor();
    console.log(route, (await page.locator("main").innerText()).slice(0, 60));
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
