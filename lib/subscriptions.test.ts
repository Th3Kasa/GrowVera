// Run with `npm test` (tsx + node:test, with the react-server condition so the
// `server-only` marker in lib/db resolves to its empty server build).
import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test, type TestContext } from "node:test";
import { inspect } from "node:util";
import { neonConfig } from "@neondatabase/serverless";
import { isEntitled, upsertSubscription, type SubscriptionRecord } from "./subscriptions";

const EMAIL = "jane.doe@example.com";
const FAKE_PASSWORD = "not-a-real-password";
// Fake, unroutable (.invalid) connection string. Every DB call below is served
// by a stubbed fetch, so nothing leaves the machine.
const FAKE_DATABASE_URL = `postgresql://test_user:${FAKE_PASSWORD}@ep-test-0000.invalid/testdb?sslmode=require`;

const record: SubscriptionRecord = {
  stripe_subscription_id: "sub_test_123",
  stripe_customer_id: "cus_test_123",
  customer_email: EMAIL,
  tier: "pro",
  status: "active",
  current_period_end: "2026-12-31T00:00:00.000Z",
};

interface FetchCall {
  url: string;
  body: { query: string; params: unknown[] };
}

const originalDatabaseUrl = process.env.DATABASE_URL;
let fetchCalls: FetchCall[] = [];

/** Routes the Neon HTTP driver through `respond` and records every request. */
function stubNeonFetch(respond: () => Response | Promise<Response>): void {
  neonConfig.fetchFunction = async (url: string, init: { body: string }) => {
    fetchCalls.push({ url: String(url), body: JSON.parse(init.body) });
    return respond();
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function logged(calls: { arguments: unknown[] }[]): string {
  return calls.map((c) => inspect(c.arguments, { depth: 5 })).join("\n");
}

beforeEach(() => {
  fetchCalls = [];
  delete process.env.DATABASE_URL;
  // Fail closed: any request a test did not stub explicitly is an error.
  stubNeonFetch(() => {
    throw new Error("unexpected database request");
  });
});

afterEach(() => {
  neonConfig.fetchFunction = undefined;
  if (originalDatabaseUrl === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = originalDatabaseUrl;
});

describe("isEntitled", () => {
  test("grants access only for active and trialing", () => {
    assert.equal(isEntitled("active"), true);
    assert.equal(isEntitled("trialing"), true);
  });

  test("denies every other status, including missing and differently-cased values", () => {
    for (const status of [
      "past_due",
      "canceled",
      "unpaid",
      "incomplete",
      "incomplete_expired",
      "paused",
      "",
      "ACTIVE",
      " active",
      null,
      undefined,
    ]) {
      assert.equal(isEntitled(status), false, `status ${JSON.stringify(status)}`);
    }
  });
});

describe("upsertSubscription without DATABASE_URL (dev fallback)", () => {
  test("logs a redacted record, does not throw and makes no DB call", async (t: TestContext) => {
    const warn = t.mock.method(console, "warn", () => {});

    await assert.doesNotReject(upsertSubscription(record));

    assert.equal(fetchCalls.length, 0);
    assert.equal(warn.mock.callCount(), 1);
    const output = logged(warn.mock.calls);
    assert.ok(!output.includes(EMAIL), "full email must not be logged");
    assert.ok(output.includes("j***@e***.com"), "redacted email is logged");
    assert.ok(output.includes("sub_test_123"));
  });

  test("treats a blank DATABASE_URL as unset", async (t: TestContext) => {
    process.env.DATABASE_URL = "   ";
    const warn = t.mock.method(console, "warn", () => {});

    await assert.doesNotReject(upsertSubscription(record));

    assert.equal(fetchCalls.length, 0);
    assert.equal(warn.mock.callCount(), 1);
  });

  test("handles a record without optional fields", async (t: TestContext) => {
    const warn = t.mock.method(console, "warn", () => {});

    await assert.doesNotReject(
      upsertSubscription({ stripe_subscription_id: "sub_min", status: "canceled" }),
    );

    assert.equal(warn.mock.callCount(), 1);
    assert.equal(fetchCalls.length, 0);
  });

  test("fails closed in production so Stripe retries instead of dropping the event", async () => {
    const env = process.env as Record<string, string | undefined>;
    const originalNodeEnv = env.NODE_ENV;
    env.NODE_ENV = "production";
    try {
      await assert.rejects(upsertSubscription(record), /DATABASE_URL is not set/);
      assert.equal(fetchCalls.length, 0);
    } finally {
      if (originalNodeEnv === undefined) delete env.NODE_ENV;
      else env.NODE_ENV = originalNodeEnv;
    }
  });
});

describe("upsertSubscription input validation", () => {
  test("rejects malformed current_period_end values before touching the DB", async (t: TestContext) => {
    t.mock.method(console, "warn", () => {});
    process.env.DATABASE_URL = FAKE_DATABASE_URL;

    for (const value of [
      "",
      "not a date",
      "2026-12-02", // date only, no time
      "2026-12-02T10:00:00", // no timezone offset
      "2026-02-30T00:00:00Z", // JS would roll over to 2 March
      "2026-13-01T00:00:00Z",
      "2026-12-02T24:00:00Z",
      "2026-12-02T10:00:00+25:00",
      "1767139200",
    ]) {
      await assert.rejects(
        upsertSubscription({ ...record, current_period_end: value }),
        TypeError,
        `value ${JSON.stringify(value)}`,
      );
    }
    assert.equal(fetchCalls.length, 0);
  });

  test("accepts ISO date-times with Z or numeric offsets, and null", async (t: TestContext) => {
    t.mock.method(console, "warn", () => {});

    for (const value of [
      "2026-12-31T00:00:00.000Z",
      "2026-12-31T00:00:00Z",
      "2028-02-29T23:59:59+10:00",
      null,
      undefined,
    ]) {
      await assert.doesNotReject(upsertSubscription({ ...record, current_period_end: value }));
    }
  });

  test("rejects an empty subscription id or status", async (t: TestContext) => {
    t.mock.method(console, "warn", () => {});

    await assert.rejects(upsertSubscription({ ...record, stripe_subscription_id: "" }), TypeError);
    await assert.rejects(upsertSubscription({ ...record, stripe_subscription_id: "  " }), TypeError);
    await assert.rejects(upsertSubscription({ ...record, status: "" }), TypeError);
    assert.equal(fetchCalls.length, 0);
  });
});

describe("upsertSubscription with DATABASE_URL", () => {
  test("upserts on stripe_subscription_id and refreshes updated_at", async () => {
    process.env.DATABASE_URL = FAKE_DATABASE_URL;
    stubNeonFetch(() => jsonResponse({ command: "INSERT", rowCount: 1, rows: [], fields: [] }));

    await upsertSubscription(record);

    assert.equal(fetchCalls.length, 1);
    const { query, params } = fetchCalls[0].body;
    assert.match(query, /^insert into "subscriptions"/);
    assert.match(query, /on conflict \("stripe_subscription_id"\) do update set/);
    assert.match(query, /"updated_at" = now\(\)/);
    // Partial events must not wipe known values.
    assert.match(query, /"customer_email" = coalesce\(excluded\.customer_email, "subscriptions"\."customer_email"\)/);
    assert.deepEqual(
      params.filter((p) => p !== null),
      ["sub_test_123", "cus_test_123", EMAIL, "pro", "active", "2026-12-31T00:00:00.000Z", "active"],
    );
  });

  test("throws a sanitised error on a database error so the webhook returns 5xx", async (t: TestContext) => {
    process.env.DATABASE_URL = FAKE_DATABASE_URL;
    const error = t.mock.method(console, "error", () => {});
    stubNeonFetch(() =>
      jsonResponse({ message: 'relation "subscriptions" does not exist', code: "42P01" }, 400),
    );

    await assert.rejects(upsertSubscription(record), (err: unknown) => {
      assert.ok(err instanceof Error);
      assert.equal(err.message, "[subscriptions] upsert failed for sub_test_123");
      assert.equal(err.cause, undefined, "no cause chain that would carry query params");
      return true;
    });

    const output = logged(error.mock.calls);
    assert.ok(output.includes("42P01"), "SQLSTATE is logged for debugging");
    assert.ok(!output.includes(EMAIL), "full email must not be logged");
    assert.ok(!output.includes(FAKE_PASSWORD), "connection string must not be logged");
  });

  test("throws on a network failure so Stripe retries", async (t: TestContext) => {
    process.env.DATABASE_URL = FAKE_DATABASE_URL;
    t.mock.method(console, "error", () => {});
    stubNeonFetch(() => {
      throw new TypeError("fetch failed");
    });

    await assert.rejects(upsertSubscription(record), /upsert failed for sub_test_123/);
  });

  test("rejects a malformed DATABASE_URL without echoing it", async () => {
    for (const value of [
      `mysql://test_user:${FAKE_PASSWORD}@host.invalid/db`,
      `postgresql://test_user:${FAKE_PASSWORD}@host.invalid`, // no database
      FAKE_PASSWORD,
    ]) {
      process.env.DATABASE_URL = value;
      await assert.rejects(upsertSubscription(record), (err: unknown) => {
        assert.ok(err instanceof Error);
        assert.ok(!err.message.includes(FAKE_PASSWORD), "password must not appear in the error");
        assert.match(err.message, /DATABASE_URL/);
        return true;
      });
    }
    assert.equal(fetchCalls.length, 0);
  });
});
