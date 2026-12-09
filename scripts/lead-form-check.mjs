/**
 * Browser check for the two-step Scorecard form and the follow-up
 * calculator against a running site (not run in CI: needs a Playwright
 * browser). /api/lead is intercepted, so nothing is stored or sent.
 *
 *   npx next start -p 3456 &
 *   node scripts/lead-form-check.mjs http://127.0.0.1:3456
 *
 * CHROMIUM_PATH=/path/to/chrome picks the browser. SHOTS_DIR=/some/dir also
 * saves screenshots (desktop 1280x800 and iPhone 13, both at 2x) of step 2,
 * the success state and the estimator.
 */
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");

const base = process.argv[2] || "http://127.0.0.1:3456";
const shots = process.env.SHOTS_DIR || "";
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

/** A page whose /api/lead is intercepted: JSON posts are recorded and answered with `reply`. */
async function openPage(contextOptions = {}) {
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  const state = { posts: [], reply: { status: 200, body: { queued: true } } };
  await page.route("**/api/lead", async (route) => {
    const req = route.request();
    const type = req.headers()["content-type"] || "";
    if (type.includes("application/json")) {
      state.posts.push(JSON.parse(req.postData() ?? "{}"));
      await route.fulfill({ status: state.reply.status, contentType: "application/json", body: JSON.stringify(state.reply.body) });
    } else {
      state.posts.push(Object.fromEntries(new URLSearchParams(req.postData() ?? "")));
      await route.fulfill({ status: 303, headers: { location: `${base}/audit/received?s=ok` } });
    }
  });
  return { context, page, state };
}

const visible = (page, sel) => page.locator(sel).first().isVisible();

async function fillStep1(page, extra = {}) {
  const values = { business: "Cronulla Rapid Plumbing", trade: "Plumber", suburb: "Cronulla NSW", name: "Pat Owner", email: "owner@example.test", phone: "0412 345 678", website: "example.com.au", ...extra };
  for (const [k, v] of Object.entries(values)) await page.fill(`#check-${k}`, v);
}

/** Click a step-2 pill by its visible label. */
const choose = (page, name, label) => page.locator(`label.gv-choice:has(input[name="${name}"])`, { hasText: label }).first().click();

async function answerStep2(page, a = {}) {
  const answers = { teamSize: "2–5", jobValue: "A$2,000–10,000", capacity: "5–15", findsVia: "Referrals", interest: "Just the free Scorecard", ...a };
  for (const [k, v] of Object.entries(answers)) await choose(page, k, v);
}

// ---------------------------------------------------------------- 1. two-step flow, attribution, payload, booking link
{
  const { context, page, state } = await openPage();
  await page.goto(`${base}/?c=k7q2&utm_source=letter&utm_medium=mail`);
  await page.waitForFunction(() => localStorage.getItem("gv_first_touch")); // set after hydration
  await page.goto(`${base}/audit`); // navigate: the first touch must survive
  await page.waitForSelector("form#check");
  await page.waitForFunction(() => document.querySelector("form#check")?.noValidate === true); // hydrated

  assert.equal(await visible(page, "#check-business"), true, "step 1 visible");
  assert.equal(await visible(page, "label.gv-choice"), false, "step 2 hidden with JavaScript");
  assert.equal(await page.locator("#check-business").getAttribute("required"), "", "business name is required");
  assert.equal(await page.locator("#check-website").getAttribute("required"), null, "website is optional");

  await page.getByRole("button", { name: "Continue to 5 questions" }).click();
  assert.equal(await visible(page, "label.gv-choice"), false, "empty step 1 does not continue");

  await fillStep1(page, { phone: "12345" });
  await page.getByRole("button", { name: "Continue to 5 questions" }).click();
  assert.equal(await visible(page, "label.gv-choice"), false, "bad phone does not continue");
  await page.fill("#check-phone", "0412 345 678");
  await page.fill("#check-website", "");
  await page.press("#check-website", "Enter"); // Enter in step 1 moves on too
  await page.waitForSelector('input[name="teamSize"]', { state: "attached" });
  assert.equal(await visible(page, "label.gv-choice"), true, "step 2 visible");
  assert.equal(await visible(page, "#check-business"), false, "step 1 hidden on step 2");
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), "Five short questions", "focus moves to the step 2 heading");
  await page.getByRole("button", { name: /Back to your business details/ }).click();
  assert.equal(await visible(page, "#check-business"), true, "back to step 1 keeps the details");
  assert.equal(await page.inputValue("#check-business"), "Cronulla Rapid Plumbing");
  await page.fill("#check-website", "example.com.au");
  await page.getByRole("button", { name: "Continue to 5 questions" }).click();

  assert.equal(await page.isChecked("#check-consent-result"), false, "result box starts unticked");
  assert.equal(await page.isChecked("#check-consent-marketing"), false, "marketing box starts unticked");
  await page.click("button[type=submit]");
  assert.equal(state.posts.length, 0, "unanswered questions block the request");
  await answerStep2(page, { interest: "The Scorecard, then a call" });
  await page.click("button[type=submit]");
  assert.equal(state.posts.length, 0, "browser blocks submit without the result box");

  await page.check("#check-consent-result");
  await page.click("button[type=submit]");
  await page.waitForSelector("text=Request received");
  assert.equal(state.posts.length, 1);
  const p = state.posts[0];
  assert.deepEqual([p.attribution.code, p.attribution.utmSource, p.attribution.utmMedium, p.attribution.landingPath], ["K7Q2", "letter", "mail", "/"]);
  assert.deepEqual([p.consentResult, p.consentMarketing, p.consentVersion], [true, false, "consent-v2"]);
  assert.deepEqual(
    [p.business, p.trade, p.suburb, p.name, p.email, p.phone, p.website],
    ["Cronulla Rapid Plumbing", "Plumber", "Cronulla NSW", "Pat Owner", "owner@example.test", "0412 345 678", "example.com.au"],
  );
  assert.deepEqual([p.teamSize, p.jobValue, p.capacity, p.findsVia, p.interest], ["2-5", "2000-10000", "5-15", "referrals", "call"], "values, not labels, are sent");
  assert.equal(p.company_url, "", "honeypot sent empty");

  const card = page.locator("#check");
  assert.equal(await card.getAttribute("data-booking"), "primary", "asked for a call → primary booking button");
  const book = page.locator("#check-book");
  assert.match(await book.textContent(), /Pick a time with Basem/);
  assert.equal(await book.getAttribute("target"), "_blank");
  assert.match(await book.getAttribute("rel"), /noopener/);
  const href = new URL(await book.getAttribute("href"));
  assert.equal(href.origin + href.pathname, "https://cal.com/growvera/book-audit");
  assert.equal(href.searchParams.get("name"), "Pat Owner");
  assert.equal(href.searchParams.get("email"), "owner@example.test");
  assert.equal(href.searchParams.get("attendeePhoneNumber"), "+61412345678", "mobile prefilled in international form");
  const notes = href.searchParams.get("notes");
  for (const needle of ["Business: Cronulla Rapid Plumbing", "Trade: Plumber", "Suburb: Cronulla NSW", "Team size: 2–5", "Typical job: A$2,000–10,000", "Room for new jobs a month: 5–15", "Customers find them via: Referrals", "Wants: The Scorecard, then a call"]) assert.ok(notes.includes(needle), `notes include ${needle}`);
  assert.match(await card.textContent(), /We follow up by email at owner@example\.test/);
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), "Request received.", "focus moves to the confirmation");
  console.log("✓ two steps, attribution, payload values, booking link prefilled");

  // A recent request on file: honest copy, and the prefilled booking is still pushed (even for a C fit). No mobile, no phone param.
  const resend = async (step1 = {}, step2 = {}) => {
    await page.goto(`${base}/audit`);
    await page.waitForFunction(() => document.querySelector("form#check")?.noValidate === true);
    await fillStep1(page, step1);
    await page.getByRole("button", { name: "Continue to 5 questions" }).click();
    await answerStep2(page, step2);
    await page.check("#check-consent-result");
    await page.check("#check-consent-marketing");
    await page.click("button[type=submit]");
  };
  state.reply = { status: 200, body: { queued: false, reason: "recent_request" } };
  await resend({ phone: "" }, { teamSize: "Just me", jobValue: "Under A$500", capacity: "Under 5" });
  await page.waitForSelector("text=We already have your request.");
  assert.equal(await page.locator("#check").getAttribute("data-state"), "recent");
  assert.equal(await page.locator("#check").getAttribute("data-booking"), "primary", "a returning lead gets the primary booking push");
  assert.match(await page.locator("#check").textContent(), /already have a recent request for owner@example\.test, so we have not started another/);
  const again = new URL(await page.locator("#check-book").getAttribute("href"));
  assert.deepEqual([again.searchParams.get("name"), again.searchParams.get("email"), again.searchParams.has("phone")], ["Pat Owner", "owner@example.test", false], "prefilled; no phone param when the mobile is blank");
  assert.match(await page.locator("#check-book").textContent(), /Pick a time with Basem/);
  assert.equal(state.posts.at(-1).consentMarketing, true);
  assert.equal(state.posts.at(-1).attribution.code, "K7Q2");
  console.log("✓ recent request: honest copy and the prefilled booking push");

  // store failure: truthful error, form stays
  state.reply = { status: 502, body: { error: "We couldn't store your request just now. Please try again in a little while.", queued: false } };
  await resend();
  await page.waitForSelector("form#check [role=alert]");
  assert.match(await page.textContent("form#check [role=alert]"), /couldn't store/);
  console.log("✓ store-failure message");

  // C fit: the booking is offered, but softer
  state.reply = { status: 200, body: { queued: true } };
  await page.goto(`${base}/audit`);
  await page.waitForFunction(() => document.querySelector("form#check")?.noValidate === true);
  await fillStep1(page);
  await page.getByRole("button", { name: "Continue to 5 questions" }).click();
  await answerStep2(page, { teamSize: "Just me", jobValue: "Under A$500", capacity: "Under 5" });
  await page.check("#check-consent-result");
  await page.click("button[type=submit]");
  await page.waitForSelector("text=Request received");
  assert.equal(await page.locator("#check").getAttribute("data-booking"), "soft");
  assert.ok(await page.locator("#check-book").isVisible());
  console.log("✓ C fit gets the softer booking button");
  await context.close();
}

// ---------------------------------------------------------------- 2. estimator: live maths, presets, blanks, margin
{
  const { context, page } = await openPage();
  await page.goto(`${base}/`);
  await page.waitForFunction(() => document.querySelector("form#check")?.noValidate === true);
  const est = page.locator("[data-estimator]");
  const out = (k) => est.locator(`[data-out="${k}"]`).textContent();
  // Defaults: solar + battery A$15,000, 30 leads at A$60, 5% now, 10% tested.
  assert.deepEqual(
    [await out("lead-spend"), await out("cost-now"), await out("cost-tested"), await out("extra-installs"), await out("extra-revenue-month"), await out("extra-revenue-year")],
    ["A$1,800", "A$1,200", "A$600", "1.5", "A$22,500", "A$270,000"],
  );
  assert.equal(await est.locator('[data-out="extra-gp-month"]').count(), 0, "no gross profit lines while margin is blank");
  // Preset: ducted air-con.
  await est.getByRole("button", { name: "Ducted air-con" }).click();
  assert.equal(await est.getByLabel("Average job value").inputValue(), "10756");
  assert.equal(await out("extra-revenue-month"), "A$16,134");
  // Your own numbers, then a margin.
  await est.getByLabel("Leads you buy a month").fill("40");
  await est.getByLabel("Your close rate now").fill("8");
  await est.getByLabel("Close rate to test").fill("12");
  await est.getByLabel("Average job value").fill("12000");
  assert.equal(await est.getByRole("button", { name: "Custom" }).getAttribute("aria-pressed"), "true", "typing a job value switches to Custom");
  assert.deepEqual([await out("cost-now"), await out("cost-tested"), await out("extra-installs"), await out("extra-revenue-month")], ["A$750", "A$500", "1.6", "A$19,200"]);
  await est.getByLabel("Gross margin (optional)").fill("30");
  assert.equal(await out("extra-gp-month"), "A$5,760");
  // Zero close rate: no cost per sale.
  await est.getByLabel("Your close rate now").fill("0");
  assert.equal(await out("cost-now"), "Not available");
  assert.match(await est.textContent(), /Your numbers, not a forecast\. No independent Australian close-rate benchmark exists\./);
  await page.getByRole("link", { name: "Request my free Scorecard" }).click();
  await page.waitForFunction(() => location.hash === "#check");
  console.log("✓ estimator: defaults, preset, own numbers, margin, zero close rate, link to the form");
  await context.close();
}

// ---------------------------------------------------------------- 2b. estimator without JavaScript: server-rendered defaults
{
  const { context, page } = await openPage({ javaScriptEnabled: false });
  await page.goto(`${base}/`);
  const est = page.locator("[data-estimator]");
  assert.equal(await est.locator('[data-out="cost-now"]').textContent(), "A$1,200");
  assert.equal(await est.locator('[data-out="extra-revenue-month"]').textContent(), "A$22,500");
  console.log("✓ estimator without JavaScript: server-rendered defaults");
  await context.close();
}

// ---------------------------------------------------------------- 3. without JavaScript: one long form, native post
{
  const { context, page, state } = await openPage({ javaScriptEnabled: false });
  await page.goto(`${base}/audit`);
  assert.equal(await visible(page, 'label.gv-choice'), true, "step 2 is shown without JavaScript");
  assert.equal(await visible(page, "text=Continue to 5 questions"), false, "no Continue button without JavaScript");
  assert.equal(await visible(page, "text=Step 1 of 2"), false);
  await fillStep1(page);
  await answerStep2(page);
  await page.check("#check-consent-result");
  await page.click("button[type=submit]");
  await page.waitForURL(/\/audit\/received\?s=ok/);
  assert.match(await page.textContent("h1"), /Request received/);
  assert.equal(await page.locator('a[href="/book"]').count() > 0, true);
  const p = state.posts[0];
  assert.deepEqual([p.business, p.teamSize, p.interest, p.consentResult, p.consentVersion], ["Cronulla Rapid Plumbing", "2-5", "check", "on", "consent-v2"]);
  console.log("✓ without JavaScript: long form posts natively and lands on /audit/received");
  await context.close();
}

// ---------------------------------------------------------------- 4. screenshots
if (shots) {
  mkdirSync(shots, { recursive: true });
  const profiles = [
    ["desktop", { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 }],
    ["iphone13", { ...devices["iPhone 13"], deviceScaleFactor: 2 }],
  ];
  const saved = [];
  for (const [name, options] of profiles) {
    const { context, page } = await openPage(options);
    await page.goto(`${base}/`);
    await page.waitForFunction(() => document.querySelector("form#check")?.noValidate === true);
    await page.evaluate(() => document.fonts.ready);
    const estimator = page.locator("#whats-at-stake");
    await estimator.scrollIntoViewIfNeeded();
    let file = join(shots, `${name}-estimator.png`);
    await estimator.screenshot({ path: file });
    saved.push(file);

    await fillStep1(page);
    await page.getByRole("button", { name: "Continue to 5 questions" }).click();
    await answerStep2(page, { interest: "The Scorecard, then a call" });
    await page.check("#check-consent-result");
    await page.locator("form#check").scrollIntoViewIfNeeded();
    file = join(shots, `${name}-form-step2.png`);
    await page.locator("form#check").screenshot({ path: file });
    saved.push(file);

    await page.click("button[type=submit]");
    await page.waitForSelector("text=Request received");
    await page.locator("#check-book").scrollIntoViewIfNeeded();
    await page.waitForTimeout(600); // sticky mobile bar fade
    const onTop = await page.locator("#check-book").evaluate((el) => {
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    });
    assert.ok(onTop, `${name}: nothing covers the booking button after a request`);
    await page.locator("#check").scrollIntoViewIfNeeded();
    file = join(shots, `${name}-success.png`);
    await page.locator("#check").screenshot({ path: file });
    saved.push(file);

    await page.goto(`${base}/`);
    await page.waitForFunction(() => document.querySelector("form#check")?.noValidate === true);
    await page.evaluate(() => document.fonts.ready);
    file = join(shots, `${name}-hero-step1.png`);
    await page.screenshot({ path: file });
    saved.push(file);
    await context.close();
  }
  console.log("screenshots:\n  " + saved.join("\n  "));
}

await browser.close();
console.log("lead form check passed");
