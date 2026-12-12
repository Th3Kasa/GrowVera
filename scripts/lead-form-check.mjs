/**
 * Browser check for the Scorecard form (src/components/ScorecardForm.tsx) and the
 * follow-up calculator, against a running site. Not run in CI: it needs a
 * Playwright browser. /api/lead and /api/lead/qualify are intercepted, so
 * nothing is stored or sent.
 *
 *   npx next start -p 3456 &
 *   node scripts/lead-form-check.mjs http://127.0.0.1:3456
 *
 * CHROMIUM_PATH=/path/to/chrome picks the browser. SHOTS_DIR=/some/dir also
 * saves screenshots of the hero form at 375px and 1280px, and of the
 * estimator, the form's optional questions and the confirmation.
 */
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");

// The exact copy the form shows, read from src/lib/qualify.ts so this check cannot drift from it.
const qualifySource = readFileSync(new URL("../src/lib/qualify.ts", import.meta.url), "utf8");
const constant = (name) => {
  const m = qualifySource.match(new RegExp(`export const ${name} = "([^"]+)"`));
  if (!m) throw new Error(`${name} not found in src/lib/qualify.ts`);
  return m[1];
};
const RESPONSE_TEST_LABEL = constant("RESPONSE_TEST_LABEL");
const NUMBERS_LEGEND = constant("SCORECARD_NUMBERS_LEGEND");

const base = process.argv[2] || "http://127.0.0.1:3456";
const shots = process.env.SHOTS_DIR || "";
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

/**
 * A page whose /api/lead and /api/lead/qualify are intercepted. JSON posts are
 * recorded and answered with `reply` / `qualifyReply`; a native form post is
 * recorded and sent on to /audit/received?s=ok.
 */
async function openPage(contextOptions = {}) {
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  const state = {
    posts: [],
    qualifyPosts: [],
    reply: { status: 200, body: { queued: true, qualifyToken: "test-token" } },
    qualifyReply: { status: 200, body: { ok: true, fit: "A" } },
  };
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
  await page.route("**/api/lead/qualify", async (route) => {
    state.qualifyPosts.push(JSON.parse(route.request().postData() ?? "{}"));
    await route.fulfill({ status: state.qualifyReply.status, contentType: "application/json", body: JSON.stringify(state.qualifyReply.body) });
  });
  return { context, page, state };
}

const visible = (page, sel) => page.locator(sel).first().isVisible();

/** Waits until React has attached to the form, so the page is interactive. */
const hydrated = (page, sel = "form#check") =>
  page.waitForFunction((s) => {
    const el = document.querySelector(s);
    return Boolean(el) && Object.keys(el).some((k) => k.startsWith("__reactProps"));
  }, sel);

/** The four step-1 fields of the band form (id prefix "check"). */
async function fillStep1(page, extra = {}) {
  const values = { business: "Cronulla Rapid Plumbing", suburb: "Cronulla NSW", name: "Pat Owner", email: "owner@example.test", ...extra };
  for (const [k, v] of Object.entries(values)) await page.fill(`#check-${k}`, v);
}

/** Click a pill by its visible label (trade toggle or a question). */
const choose = (page, name, label) => page.locator(`label.gv-choice:has(input[name="${name}"])`, { hasText: label }).first().click();

/** The five optional questions, by their visible labels. */
async function answerQuestions(page, a = {}) {
  const answers = { teamSize: "2–5", jobValue: "A$500–2,000", capacity: "5–15", findsVia: "Referrals", interest: "Just the free Scorecard", ...a };
  for (const [k, v] of Object.entries(answers)) await choose(page, k, v);
}

// ---------------------------------------------------------------- 1. one step, then the optional questions, booking link
{
  const { context, page, state } = await openPage();
  await page.goto(`${base}/?c=k7q2&utm_source=letter&utm_medium=mail`);
  await page.waitForFunction(() => localStorage.getItem("gv_first_touch")); // set after hydration
  await page.goto(`${base}/audit`); // navigate: the first touch must survive
  await hydrated(page);

  for (const id of ["check-business", "check-suburb", "check-name", "check-email"]) assert.equal(await visible(page, `#${id}`), true, `${id} shown on step 1`);
  assert.equal(await page.isChecked('input[name="trade"][value="solar installer"]'), true, "Solar & Battery is the default trade");
  assert.equal(await page.locator("label.gv-choice:has(input[name=trade])").count(), 2, "two trade pills");
  const tradeText = (await page.locator("form#check fieldset:has(input[name=trade])").innerText()).replace(/\s+/g, " ");
  assert.ok(tradeText.includes("Solar & Battery HVAC"), `trade labels read "Solar & Battery HVAC" (got "${tradeText}")`);
  assert.ok(!tradeText.includes("BatteryHVAC"), "the trade labels are not run together");
  assert.equal(await page.locator("text=online or national").count(), 0, "no online or national box");
  assert.equal(await page.locator("text=Continue to 5 questions").count(), 0, "no step-2 button");
  assert.equal(await page.locator("input[name=consentResult]").count(), 0, "no separate result box");
  assert.equal(await page.locator("#check-website").count(), 0, "website is asked after the request, not on step 1");
  assert.equal(await page.isChecked("#check-consent-marketing"), false, "marketing box starts unticked");
  assert.notEqual(await page.locator("#check-business").getAttribute("required"), null, "business name is required");

  await page.click("button[type=submit]");
  assert.equal(state.posts.length, 0, "empty step 1 is not sent");

  await choose(page, "trade", "HVAC");
  assert.equal(await page.isChecked('input[name="trade"][value="air conditioning installer"]'), true, "the pill switches the trade");
  await fillStep1(page);
  await page.check("#check-consent-marketing");
  await page.click("button[type=submit]");
  await page.waitForSelector("text=Thanks. Basem will check your Scorecard and email it to you.");
  assert.equal(await page.evaluate(() => document.activeElement?.tagName), "H3", "focus moves to the confirmation heading");
  assert.equal(state.posts.length, 1);
  const p = state.posts[0];
  assert.deepEqual([p.attribution.code, p.attribution.utmSource, p.attribution.utmMedium, p.attribution.landingPath], ["K7Q2", "letter", "mail", "/"]);
  assert.deepEqual([p.consentVersion, p.consentMarketing], ["consent-v3", true]);
  assert.deepEqual([p.business, p.trade, p.suburb, p.name, p.email], ["Cronulla Rapid Plumbing", "air conditioning installer", "Cronulla NSW", "Pat Owner", "owner@example.test"], "four fields and the trade string, no answers");
  assert.equal(p.teamSize, undefined, "the first request carries no answers");
  assert.ok(["Enquiry & Visibility Scorecard", "Lost-Job Scorecard"].includes(p.scorecardName), "step 1 sends the scorecard name");
  console.log("✓ step 1: four fields and the trade toggle post to /api/lead with consent-v3");

  // The optional questions: website and mobile, then the five answers, with the token from the first request.
  await page.waitForSelector("text=Want a sharper Scorecard?");
  // Scorecard v2: the numbers group (no battery field for HVAC) and the response-test box, unticked
  assert.equal(await page.locator(`legend:text-is("${NUMBERS_LEGEND}")`).count(), 1, "the numbers group is shown");
  assert.equal(await page.locator("#check-n-openBatteryQuotes").count(), 0, "the battery field is asked only of Solar & Battery");
  assert.equal(await page.isChecked("#check-response-test"), false, "the response-test box starts unticked");
  assert.equal((await page.locator("label:has(#check-response-test)").innerText()).replace(/\s+/g, " ").trim(), RESPONSE_TEST_LABEL, "the response-test box has the exact label");
  await page.click('button:has-text("Send answers")');
  assert.equal(state.qualifyPosts.length, 0, "unanswered questions block the answers");
  await page.fill("#check-q-website", "not a website");
  await page.click('button:has-text("Send answers")');
  assert.equal(state.qualifyPosts.length, 0, "a bad website blocks the answers");
  await page.fill("#check-q-website", "example.com.au");
  await answerQuestions(page, { teamSize: "6–15", jobValue: "A$2,000–10,000", capacity: "15–40", findsVia: "Google search", interest: "The Scorecard, then a call about my leads and quotes" });
  await page.fill("#check-n-avgJobValue", "1.5");
  await page.click('button:has-text("Send answers")');
  assert.equal(state.qualifyPosts.length, 0, "a decimal in the numbers is refused before the post");
  assert.match(await page.textContent("#check [role=alert]"), /whole number/);
  await page.fill("#check-n-avgJobValue", "10,000");
  await page.fill("#check-n-leadsPerMonth", "30");
  await page.check("#check-response-test");
  await page.fill("#check-q-phone", "0412 345 678");
  await answerQuestions(page, { teamSize: "6–15", jobValue: "A$2,000–10,000", capacity: "15–40", findsVia: "Google search", interest: "The Scorecard, then a call about my leads and quotes" });
  await page.click('button:has-text("Send answers")');
  await page.waitForSelector("text=Thanks, your answers are in.");
  assert.equal(state.qualifyPosts.length, 1);
  const q = state.qualifyPosts[0];
  assert.deepEqual([q.token, q.website, q.phone, q.teamSize, q.jobValue, q.capacity, q.findsVia, q.interest], ["test-token", "example.com.au", "0412 345 678", "6-15", "2000-10000", "15-40", "google", "call"]);
  assert.equal(q.responseTest, "on", "the ticked response-test box is posted as on");
  assert.deepEqual([q.avgJobValue, q.leadsPerMonth], [10000, 30], "the numbers are posted as whole numbers");
  assert.equal(await page.locator("#check").getAttribute("data-booking"), "primary", "asked for a call gives the primary booking button");
  assert.match(await page.locator("#check-book").textContent(), /Pick a time with Basem/);
  const href = new URL(await page.locator("#check-book").getAttribute("href"));
  assert.equal(href.origin + href.pathname, "https://cal.com/growvera/book-audit");
  assert.equal(href.searchParams.get("name"), "Pat Owner");
  assert.equal(href.searchParams.get("email"), "owner@example.test");
  assert.equal(href.searchParams.get("attendeePhoneNumber"), "+61412345678", "mobile from the optional questions is prefilled");
  const notes = href.searchParams.get("notes");
  for (const needle of ["Business: Cronulla Rapid Plumbing", "Trade: HVAC", "Suburb: Cronulla NSW", "Team size: 6–15", "Typical job: A$2,000–10,000", "Room for new jobs a month: 15–40", "Customers find them via: Google search", "Wants: The Scorecard, then a call"]) assert.ok(notes.includes(needle), `notes include ${needle}`);
  console.log("✓ optional questions post to /api/lead/qualify with the token; booking link prefilled with the answers");
  await context.close();
}

// ---------------------------------------------------------------- 1b. other states of the confirmation
{
  // A recent request on file: honest copy, no optional questions, the booking still pushed.
  const { context, page, state } = await openPage();
  state.reply = { status: 200, body: { queued: false, reason: "recent_request" } };
  await page.goto(`${base}/audit`);
  await hydrated(page);
  await fillStep1(page);
  await page.click("button[type=submit]");
  await page.waitForSelector("text=We already have your request.");
  assert.equal(await page.locator("#check").getAttribute("data-state"), "recent");
  assert.equal(await page.locator("text=Want a sharper Scorecard?").count(), 0, "no optional questions for a recent request");
  assert.equal(await page.locator("#check").getAttribute("data-booking"), "primary", "a returning lead gets the primary booking push");
  assert.match(await page.locator("#check").textContent(), /already have a recent request for owner@example\.test, so we have not started another/);
  console.log("✓ recent request: honest copy, no questions, primary booking");

  // Store failure: truthful error, the form stays.
  state.reply = { status: 502, body: { error: "We couldn't store your request just now. Please try again in a little while.", queued: false } };
  await page.goto(`${base}/audit`);
  await hydrated(page);
  await fillStep1(page);
  await page.click("button[type=submit]");
  await page.waitForSelector("form#check [role=alert]");
  assert.match(await page.textContent("form#check [role=alert]"), /couldn't store/);
  console.log("✓ store-failure message, form stays");

  // No token (UNSUBSCRIBE_SECRET unset on the server): confirmation without the questions, soft booking.
  state.reply = { status: 200, body: { queued: true } };
  await page.goto(`${base}/audit`);
  await hydrated(page);
  await fillStep1(page);
  await page.click("button[type=submit]");
  await page.waitForSelector("text=Thanks. Basem will check your Scorecard");
  assert.equal(await page.locator("text=Want a sharper Scorecard?").count(), 0, "no questions without a token");
  assert.equal(await page.locator("#check").getAttribute("data-booking"), "soft");
  assert.ok(await page.locator("#check-book").isVisible());
  console.log("✓ no token: confirmation only, soft booking");
  await context.close();

  // Skip: the questions close and nothing more is sent.
  const skip = await openPage();
  await skip.page.goto(`${base}/audit`);
  await hydrated(skip.page);
  await fillStep1(skip.page);
  await skip.page.click("button[type=submit]");
  await skip.page.waitForSelector("text=Want a sharper Scorecard?");
  await skip.page.click("button:has-text('Skip')");
  assert.equal(await skip.page.locator("text=Want a sharper Scorecard?").count(), 0, "Skip closes the questions");
  assert.equal(skip.state.qualifyPosts.length, 0);
  assert.ok(await skip.page.locator("#check-book").isVisible(), "booking still offered after Skip");
  console.log("✓ Skip closes the optional questions");
  await skip.context.close();

  // A C fit: the booking is offered, but softer.
  const c = await openPage();
  await c.page.goto(`${base}/audit`);
  await hydrated(c.page);
  await fillStep1(c.page);
  await c.page.click("button[type=submit]");
  await c.page.waitForSelector("text=Want a sharper Scorecard?");
  assert.equal(await c.page.locator("#check-n-openBatteryQuotes").count(), 1, "Solar & Battery is asked about battery quotes");
  await answerQuestions(c.page, { teamSize: "Just me", jobValue: "Under A$500", capacity: "Under 5", interest: "Just the free Scorecard" });
  await c.page.click('button:has-text("Send answers")');
  await c.page.waitForSelector("text=Thanks, your answers are in.");
  assert.equal(c.state.qualifyPosts[0].responseTest, undefined, "an unticked box is not posted");
  assert.equal(await c.page.locator("#check").getAttribute("data-booking"), "soft", "C fit gets the softer booking");
  assert.ok(await c.page.locator("#check-book").isVisible());
  console.log("✓ C fit gets the softer booking button");
  await c.context.close();
}

// ---------------------------------------------------------------- 2. estimator: live maths, presets, blanks, margin
{
  const { context, page } = await openPage();
  await page.goto(`${base}/`);
  await hydrated(page);
  const est = page.locator("[data-estimator]");
  const out = (k) => est.locator(`[data-out="${k}"]`).textContent();
  // Defaults: Solar & Battery A$15,000, 30 leads at A$60, 25% close rate, 25% go cold.
  assert.deepEqual(
    [await out("lead-spend"), await out("cost-now"), await out("cost-all-worked"), await out("cold-leads"), await out("cold-spend-year"), await out("cold-jobs"), await out("cold-revenue-month"), await out("headline-value")],
    ["A$1,800", "A$320", "A$240", "7.5", "A$5,400", "1.9", "A$28,125", "A$337,500"],
  );
  assert.equal(await est.locator('[data-out="cold-gp-month"]').count(), 0, "no gross profit lines while margin is blank");
  assert.equal(await est.getByLabel("Close rate to test").count(), 0, "no second close rate");
  // Preset: HVAC.
  await est.getByRole("button", { name: "HVAC" }).click();
  assert.equal(await est.getByLabel("Average job value").inputValue(), "10756");
  assert.equal(await out("headline-value"), "A$242,010");
  // Cold quick pick: 40%.
  await est.getByRole("button", { name: "40%" }).click();
  assert.equal(await est.getByLabel("Leads that go cold").inputValue(), "40");
  assert.equal(await out("cold-leads"), "12");
  // Your own numbers, then a margin: 40 leads, 20% close, 30% cold, A$12,000 jobs.
  await est.getByLabel("Leads you buy a month").fill("40");
  await est.getByLabel("Close rate on leads you quote").fill("20");
  await est.getByLabel("Leads that go cold").fill("30");
  await est.getByLabel("Average job value").fill("12000");
  assert.equal(await est.getByRole("button", { name: "Custom" }).getAttribute("aria-pressed"), "true", "typing a job value switches to Custom");
  // 12 cold leads, A$720 a month on them, 2.4 jobs, A$28,800 a month. Cost per sale: A$2,400 / 5.6 = A$429, all worked A$2,400 / 8 = A$300.
  assert.deepEqual([await out("cold-leads"), await out("cold-spend-month"), await out("cold-jobs"), await out("cold-revenue-month"), await out("cost-now"), await out("cost-all-worked")], ["12", "A$720", "2.4", "A$28,800", "A$429", "A$300"]);
  await est.getByLabel("Gross margin (optional)").fill("30");
  assert.equal(await out("cold-gp-month"), "A$8,640");
  assert.match(await out("headline-label"), /Gross profit those leads were worth, a year/);
  assert.equal(await out("headline-value"), "A$103,680");
  // Zero close rate: no cost per sale.
  await est.getByLabel("Close rate on leads you quote").fill("0");
  assert.equal(await out("cost-now"), "Not available");
  assert.match(await est.textContent(), /Simple arithmetic based on your inputs, not a forecast\./);
  await page.locator('#calculator a[href="#check"]').click();
  await page.waitForFunction(() => location.hash === "#check");
  console.log("✓ estimator: defaults, preset, cold pick, own numbers, margin, zero close rate, link to the form");
  await context.close();
}

// ---------------------------------------------------------------- 2b. estimator without JavaScript: server-rendered defaults
{
  const { context, page } = await openPage({ javaScriptEnabled: false });
  await page.goto(`${base}/`);
  const est = page.locator("[data-estimator]");
  assert.equal(await est.locator('[data-out="cost-now"]').textContent(), "A$320");
  assert.equal(await est.locator('[data-out="cold-revenue-month"]').textContent(), "A$28,125");
  console.log("✓ estimator without JavaScript: server-rendered defaults");
  await context.close();
}

// ---------------------------------------------------------------- 3. without JavaScript: one short form, native post
{
  const { context, page, state } = await openPage({ javaScriptEnabled: false });
  await page.goto(`${base}/audit`);
  assert.equal(await visible(page, "#check-business"), true, "the form is shown without JavaScript");
  assert.equal(await page.locator("text=Want a sharper Scorecard?").count(), 0, "the optional questions need JavaScript");
  assert.equal(await page.locator("text=Continue to 5 questions").count(), 0);
  await choose(page, "trade", "HVAC");
  await fillStep1(page);
  await page.click("button[type=submit]");
  await page.waitForURL(/\/audit\/received\?s=ok/);
  assert.match(await page.textContent("h1"), /Request received/);
  assert.equal(await page.locator('a[href="/book"]').count() > 0, true);
  const p = state.posts[0];
  assert.deepEqual([p.business, p.trade, p.suburb, p.name, p.email, p.consentVersion, p.company_url], ["Cronulla Rapid Plumbing", "air conditioning installer", "Cronulla NSW", "Pat Owner", "owner@example.test", "consent-v3", ""]);
  assert.equal(p.consentMarketing, undefined, "unticked marketing is not sent");
  console.log("✓ without JavaScript: form posts natively and lands on /audit/received");
  await context.close();
}

// ---------------------------------------------------------------- 4. layout: one column below 640px, two from 640px, 48px inputs at 16px
{
  const saved = [];
  for (const width of [375, 1280]) {
    const { context, page } = await openPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
    await page.goto(`${base}/`);
    await hydrated(page, "#check");
    const boxes = await page.evaluate(() =>
      ["check-business", "check-suburb", "check-name", "check-email"].map((id) => {
        const el = document.getElementById(id);
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return { id, left: Math.round(r.left), height: Math.round(r.height), font: cs.fontSize, border: cs.borderTopColor, radius: cs.borderTopLeftRadius };
      }),
    );
    const columns = new Set(boxes.map((b) => b.left)).size;
    assert.equal(columns, width < 640 ? 1 : 2, `${width}px: ${width < 640 ? "one" : "two"} column(s)`);
    for (const b of boxes) {
      assert.equal(b.height, 48, `${b.id} is 48px tall`);
      assert.equal(b.font, "16px", `${b.id} text is 16px`);
      assert.equal(b.border, "rgb(212, 212, 212)", `${b.id} border #d4d4d4`);
      assert.equal(b.radius, "12px", `${b.id} radius 0.75rem`);
    }
    await page.focus("#check-business");
    assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById("check-business")).borderTopColor), "rgb(15, 81, 50)", "focus border #0f5132");
    if (shots) {
      mkdirSync(shots, { recursive: true });
      const file = join(shots, `hero-form-${width}.png`);
      await page.locator("#check").screenshot({ path: file });
      saved.push(file);
    }
    await context.close();
  }
  console.log(`✓ layout: one column below 640px, two from 640px; 48px inputs, 16px text, #d4d4d4 border, focus #0f5132${saved.length ? `\nscreenshots:\n  ${saved.join("\n  ")}` : ""}`);
}

// ---------------------------------------------------------------- 5. screenshots of the estimator and the request states
if (shots) {
  mkdirSync(shots, { recursive: true });
  const saved = [];
  const { context, page } = await openPage({ ...devices["iPhone 13"], deviceScaleFactor: 2 });
  await page.goto(`${base}/`);
  await hydrated(page);
  await page.evaluate(() => document.fonts.ready);
  let file = join(shots, "iphone13-estimator.png");
  await page.locator("#calculator").scrollIntoViewIfNeeded();
  await page.locator("#calculator").screenshot({ path: file });
  saved.push(file);
  await fillStep1(page);
  await page.locator("form#check button[type=submit]").click();
  await page.waitForSelector("text=Want a sharper Scorecard?");
  file = join(shots, "iphone13-questions.png");
  await page.locator("#check").screenshot({ path: file });
  saved.push(file);
  await context.close();
  console.log("screenshots:\n  " + saved.join("\n  "));
}

await browser.close();
console.log("lead form check passed");
