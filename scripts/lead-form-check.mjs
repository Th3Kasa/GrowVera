/**
 * Browser check for the free-check form against a running site (not run in CI:
 * needs a Playwright browser). /api/lead is intercepted, so nothing is stored.
 *
 *   npx next start -p 3456 &
 *   node scripts/lead-form-check.mjs http://127.0.0.1:3456
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const base = process.argv[2] || "http://127.0.0.1:3456";
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage();
const posts = [];
let reply = { status: 200, body: { queued: true } };
await page.route("**/api/lead", async (route) => {
  posts.push(JSON.parse(route.request().postData() ?? "{}"));
  await route.fulfill({ status: reply.status, contentType: "application/json", body: JSON.stringify(reply.body) });
});

await page.goto(`${base}/?c=k7q2&utm_source=letter&utm_medium=mail`);
await page.waitForFunction(() => localStorage.getItem("gv_first_touch")); // set after hydration
await page.goto(`${base}/audit`); // navigate: the first touch must survive
await page.waitForSelector("form#check");
const fill = async () => {
  await page.fill("#check-trade", "Plumber");
  await page.fill("#check-suburb", "Cronulla NSW");
  await page.fill("#check-email", "owner@example.test");
  await page.fill("#check-website", "example.com.au");
};
await fill();

assert.equal(await page.isChecked("#check-consent-result"), false, "result box starts unticked");
assert.equal(await page.isChecked("#check-consent-marketing"), false, "marketing box starts unticked");

await page.click("button[type=submit]");
assert.equal(posts.length, 0, "browser blocks submit without the result box");

await page.check("#check-consent-result");
await page.click("button[type=submit]");
await page.waitForSelector("text=Request received");
assert.equal(posts.length, 1);
let p = posts[0];
assert.deepEqual([p.attribution.code, p.attribution.utmSource, p.attribution.utmMedium, p.attribution.landingPath], ["K7Q2", "letter", "mail", "/"]);
assert.deepEqual([p.consentResult, p.consentMarketing, p.consentVersion], [true, false, "consent-v1"]);
assert.equal(p.email, "owner@example.test");

// repeat reply and store failure give truthful, different messages; marketing tick is sent
for (const [r, expect] of [
  [{ status: 200, body: { queued: false, reason: "recent_request" } }, /already have a recent request/],
  [{ status: 502, body: { error: "We couldn't store your request just now. Please try again in a little while.", queued: false } }, /couldn't store/],
]) {
  reply = r;
  await page.goto(`${base}/audit`);
  await fill();
  await page.check("#check-consent-result");
  await page.check("#check-consent-marketing");
  await page.click("button[type=submit]");
  await page.waitForSelector("[role=alert]");
  assert.match(await page.textContent("[role=alert]"), expect);
  assert.equal(posts.at(-1).consentMarketing, true);
  assert.equal(posts.at(-1).attribution.code, "K7Q2");
}
await browser.close();
console.log("lead form check passed:", JSON.stringify(posts[0].attribution));
