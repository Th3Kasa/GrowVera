-- Scorecard v2: the optional numbers, the response-test consent and the test time on Leads
-- (src/lib/schema.ts Leads entry, written by src/app/api/lead/qualify/route.ts).
-- Additive only: ALTER TABLE ... ADD COLUMN, one per column, applied once each (scripts/d1-migrate.ts).
-- Types follow scripts/d1-schema.ts: text and dateTime are TEXT, checkbox is INTEGER, number is REAL.
-- 0001 is regenerated from src/lib/schema.ts; on a database built from it these ALTERs are skipped as duplicate columns (scripts/d1-migrate.ts).

-- the visitor's optional numbers, as JSON, with only the numbers they gave (src/lib/qualify.ts scorecardFields)
ALTER TABLE "Leads" ADD COLUMN "ScorecardAnswers" TEXT;
-- which Scorecard name the visitor saw (SCORECARD_NAME_VARIANTS in src/lib/freeCheck.ts)
ALTER TABLE "Leads" ADD COLUMN "ScorecardName" TEXT;
-- the visitor ticked the response-test box
ALTER TABLE "Leads" ADD COLUMN "ResponseTestConsent" INTEGER;
-- when they ticked it (ISO time)
ALTER TABLE "Leads" ADD COLUMN "ResponseTestConsentAt" TEXT;
-- the exact wording they agreed to (RESPONSE_TEST_LABEL)
ALTER TABLE "Leads" ADD COLUMN "ResponseTestConsentText" TEXT;
-- when the labelled test enquiry is due: a random time 1 to 7 days after consent (ISO time)
ALTER TABLE "Leads" ADD COLUMN "ResponseTestAt" TEXT;
-- minutes from the test enquiry to the reply, recorded by hand after the test
ALTER TABLE "Leads" ADD COLUMN "ResponseTestMinutes" REAL;
