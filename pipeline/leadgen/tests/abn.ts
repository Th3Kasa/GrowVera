/**
 * Offline tests for the ABN Lookup client (abn.ts). No network: the fetch is a
 * fake that returns canned JSONP.
 */
import assert from "node:assert/strict";
import { abnDetails, abnQualifies, throttled, validAbn } from "../abn";

const GUID = "test-guid-0123";

/** A fake ABR endpoint that returns `text` and records every URL requested. */
function fakeAbr(text: string, calls: string[], status = 200): typeof fetch {
  return (async (input: string | URL | Request) => {
    calls.push(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    return new Response(text, { status });
  }) as typeof fetch;
}

const ACTIVE = `cb({"Abn":"51824753556","AbnStatus":"Active","AbnStatusEffectiveFrom":"2000-07-01","Acn":"","AddressDate":"2020-01-01","AddressPostcode":"2750","AddressState":"NSW","BusinessName":["EXAMPLE SOLAR"],"EntityName":"EXAMPLE SOLAR PTY LTD","EntityTypeCode":"PRV","EntityTypeName":"Australian Private Company","Gst":"2010-07-01","Message":""});`;
const CANCELLED = `cb({"Abn":"50329139726","AbnStatus":"Cancelled","AbnStatusEffectiveFrom":"2015-01-01","Acn":"","AddressDate":"2015-01-01","AddressPostcode":"2000","AddressState":"NSW","BusinessName":[],"EntityName":"EXAMPLE CANCELLED PTY LTD","EntityTypeCode":"PRV","EntityTypeName":"Australian Private Company","Gst":"","Message":""});`;

export async function run(): Promise<void> {
  // ---- checksum
  assert.equal(validAbn("51 824 753 556"), true, "known-valid ABN with spaces");
  assert.equal(validAbn("51824753556"), true, "known-valid ABN without spaces");
  assert.equal(validAbn("50 329 139 726"), true, "second known-valid ABN");
  assert.equal(validAbn("51 824 753 557"), false, "wrong check digit");
  assert.equal(validAbn("51 824 753 55"), false, "too short");
  assert.equal(validAbn("51 824 753 55a"), false, "non-digit");
  assert.equal(validAbn("01 824 753 556"), false, "leading zero");
  assert.equal(validAbn(""), false, "empty");

  // ---- guards run before any request
  {
    const calls: string[] = [];
    await assert.rejects(abnDetails("51 824 753 557", { guid: GUID, fetchImpl: fakeAbr(ACTIVE, calls) }), /invalid ABN/);
    await assert.rejects(abnDetails("51 824 753 556", { guid: " ", fetchImpl: fakeAbr(ACTIVE, calls) }), /GUID missing/);
    assert.equal(calls.length, 0, "no request for an invalid ABN or an empty GUID");
  }

  // ---- active record: JSONP parsed, URL built from digits and GUID
  {
    const calls: string[] = [];
    const d = await abnDetails("51 824 753 556", { guid: GUID, fetchImpl: fakeAbr(ACTIVE, calls) });
    assert.deepEqual(d, {
      abn: "51824753556",
      active: true,
      entityName: "EXAMPLE SOLAR PTY LTD",
      businessNames: ["EXAMPLE SOLAR"],
      state: "NSW",
      postcode: "2750",
      gst: true,
      entityType: "Australian Private Company",
    });
    assert.equal(calls.length, 1);
    const u = new URL(calls[0]);
    assert.equal(u.origin + u.pathname, "https://abr.business.gov.au/json/AbnDetails.aspx");
    assert.equal(u.searchParams.get("abn"), "51824753556");
    assert.equal(u.searchParams.get("callback"), "cb");
    assert.equal(u.searchParams.get("guid"), GUID);
    assert.ok(abnQualifies(d).ok, "an active ABN qualifies");
    assert.match(abnQualifies(d).reason, /Australian Private Company/, "the reason names the entity type");
  }

  // ---- cancelled record: parsed as not active, does not qualify
  {
    const d = await abnDetails("50 329 139 726", { guid: GUID, fetchImpl: fakeAbr(CANCELLED, []) });
    assert.equal(d?.active, false);
    assert.equal(d?.gst, false, "an empty Gst date means not registered for GST");
    assert.equal(abnQualifies(d).ok, false, "a cancelled ABN does not qualify");
  }

  // ---- not found: null, does not qualify
  {
    const d = await abnDetails("51 824 753 556", { guid: GUID, fetchImpl: fakeAbr(`cb({"Message":"No records found."});`, []) });
    assert.equal(d, null, "not found gives null");
    assert.equal(abnQualifies(d).ok, false, "not found does not qualify");
  }

  // ---- other service errors throw, and the GUID never appears in the message
  {
    const echoed = `cb({"Message":"The GUID entered (${GUID}) is not recognised as a Registered Party"});`;
    await assert.rejects(
      abnDetails("51 824 753 556", { guid: GUID, fetchImpl: fakeAbr(echoed, []) }),
      (err: Error) => {
        assert.match(err.message, /^ABN Lookup: /);
        assert.match(err.message, /not recognised as a Registered Party/);
        assert.ok(!err.message.includes(GUID), "the GUID is not in the error");
        return true;
      },
    );
    await assert.rejects(abnDetails("51 824 753 556", { guid: GUID, fetchImpl: fakeAbr("<html>down</html>", [], 503) }), /HTTP 503/);
    await assert.rejects(abnDetails("51 824 753 556", { guid: GUID, fetchImpl: fakeAbr("not jsonp", []) }), /unexpected response/);
  }

  // ---- throttle: calls are spaced by minGapMs, sleeps recorded (no real waiting)
  {
    const sleeps: number[] = [];
    const sleep = async (ms: number) => void sleeps.push(ms);
    const last = { at: Date.now() };
    const out = await Promise.all([1, 2, 3].map((n) => throttled(async () => n, last, 1000, sleep)));
    assert.deepEqual(out, [1, 2, 3], "every call still runs");
    assert.equal(sleeps.length, 3, "three calls made within one gap are each spaced out");
    assert.ok(sleeps[0] > 900 && sleeps[0] <= 1000, `first wait is about one gap (${sleeps[0]})`);
    assert.ok(sleeps[1] > 1900 && sleeps[1] <= 2000, `second wait is two gaps (${sleeps[1]})`);
    assert.ok(sleeps[2] > 2900 && sleeps[2] <= 3000, `third wait is three gaps (${sleeps[2]})`);

    const idle: number[] = [];
    await throttled(async () => "ok", { at: 0 }, 1000, async (ms) => void idle.push(ms));
    assert.equal(idle.length, 0, "no wait when the last call was long ago");
  }

  console.log("abn tests: ok");
}
