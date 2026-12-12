-- GrowVera client reports: schema for the monthly Evidence report.
--
-- TOTALS ONLY. Never load customer names, phone numbers, email addresses, street
-- addresses or message text into these tables (Terms clause 10). The only names here
-- are the client's own business name in reports.clients.display_name.
--
-- Every table has source (where the number came from) and pulled_at (when it was pulled).
-- The report prints both under each section.
--
-- Runs once, on the first start of an empty data volume (docker-entrypoint-initdb.d).
-- The read-only role's password is NOT set here. See README.md, "Set the reader password".

CREATE SCHEMA IF NOT EXISTS reports;

CREATE TABLE reports.clients (
    client_id     text        NOT NULL,
    display_name  text        NOT NULL,
    plan_id       text        NOT NULL,
    started_on    date        NOT NULL,
    source        text        NOT NULL,
    pulled_at     timestamptz NOT NULL,
    PRIMARY KEY (client_id)
);

-- month is the first day of the month, for example 2027-01-01.

CREATE TABLE reports.lead_source_month (
    client_id     text          NOT NULL REFERENCES reports.clients (client_id),
    month         date          NOT NULL CHECK (extract(day FROM month) = 1),
    lead_source   text          NOT NULL,
    enquiries     integer       NOT NULL,
    quotes_sent   integer       NOT NULL,
    jobs_won      integer       NOT NULL,
    spend_aud     numeric(12,2) NOT NULL,
    source        text          NOT NULL,
    pulled_at     timestamptz   NOT NULL,
    PRIMARY KEY (client_id, month, lead_source)
);

CREATE TABLE reports.response_time_month (
    client_id                     text        NOT NULL REFERENCES reports.clients (client_id),
    month                         date        NOT NULL CHECK (extract(day FROM month) = 1),
    enquiries_measured            integer     NOT NULL,
    median_first_response_minutes numeric(10,1),
    source                        text        NOT NULL,
    pulled_at                     timestamptz NOT NULL,
    PRIMARY KEY (client_id, month)
);

CREATE TABLE reports.reviews_month (
    client_id        text          NOT NULL REFERENCES reports.clients (client_id),
    month            date          NOT NULL CHECK (extract(day FROM month) = 1),
    review_count_end integer       NOT NULL,
    average_rating   numeric(3,2),
    new_reviews      integer       NOT NULL,
    source           text          NOT NULL,
    pulled_at        timestamptz   NOT NULL,
    PRIMARY KEY (client_id, month)
);

CREATE TABLE reports.profile_actions_month (
    client_id         text        NOT NULL REFERENCES reports.clients (client_id),
    month             date        NOT NULL CHECK (extract(day FROM month) = 1),
    calls             integer     NOT NULL,
    website_clicks    integer     NOT NULL,
    direction_requests integer    NOT NULL,
    source            text        NOT NULL,
    pulled_at         timestamptz NOT NULL,
    PRIMARY KEY (client_id, month)
);

-- Search Console scope=generativeAi: AI Overviews and AI Mode combined. No query breakdown.
CREATE TABLE reports.ai_clicks_month (
    client_id    text        NOT NULL REFERENCES reports.clients (client_id),
    month        date        NOT NULL CHECK (extract(day FROM month) = 1),
    page         text        NOT NULL,
    clicks       integer     NOT NULL,
    impressions  integer     NOT NULL,
    source       text        NOT NULL,
    pulled_at    timestamptz NOT NULL,
    PRIMARY KEY (client_id, month, page)
);

CREATE TABLE reports.work_log (
    client_id  text        NOT NULL REFERENCES reports.clients (client_id),
    done_on    date        NOT NULL,
    item       text        NOT NULL,
    link       text,
    source     text        NOT NULL,
    pulled_at  timestamptz NOT NULL,
    PRIMARY KEY (client_id, done_on, item)
);

-- Read-only role for Evidence. SELECT only, on the reports schema only.
-- Created with no password, so it cannot log in until README.md step sets one.
CREATE ROLE evidence_reader LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE;
GRANT CONNECT ON DATABASE reports TO evidence_reader;
GRANT USAGE ON SCHEMA reports TO evidence_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA reports TO evidence_reader;
ALTER DEFAULT PRIVILEGES IN SCHEMA reports GRANT SELECT ON TABLES TO evidence_reader;
