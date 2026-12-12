---
title: Monthly client report
---

# Monthly client report

{% table data="prepared_on" %}
    {% dimension value="prepared_on" title="Prepared on" /%}
{% /table %}

Every number below comes from the source named under it, pulled on the date shown.

{% hidden_in_print %}

{% dropdown
    id="client"
    data="client_options"
    value_column="client_id"
    label_column="display_name"
    title="Client"
/%}

{% dropdown
    id="report_month"
    data="month_options"
    value_column="month_key"
    title="Report month"
/%}

{% /hidden_in_print %}

```sql prepared_on
select to_char(now() at time zone 'Australia/Sydney', 'DD Mon YYYY') as prepared_on
```

```sql client_options
select client_id, display_name
from reports.clients
order by display_name
```

```sql month_options
select distinct to_char(month, 'YYYY-MM') as month_key
from reports.lead_source_month
order by month_key desc
```

## 1. Cost per job won, by lead source

```sql lead_source_cost
select
    lead_source,
    enquiries,
    quotes_sent,
    jobs_won,
    spend_aud,
    round(spend_aud / nullif(jobs_won, 0), 2) as cost_per_job_won_aud
from reports.lead_source_month
where client_id = {{client}}
    and to_char(month, 'YYYY-MM') = {{report_month}}
order by cost_per_job_won_aud
```

```sql lead_source_cost_source
select
    string_agg(distinct source, '; ') as source,
    to_char(max(pulled_at) at time zone 'Australia/Sydney', 'DD Mon YYYY') as pulled_on
from reports.lead_source_month
where client_id = {{client}}
    and to_char(month, 'YYYY-MM') = {{report_month}}
```

{% if data="lead_source_cost" %}

{% table data="lead_source_cost" /%}

{% table data="lead_source_cost_source" %}
    {% dimension value="source" /%}
    {% dimension value="pulled_on" title="Pulled on" /%}
{% /table %}

{% /if %}
{% else %}
No data for this month
{% /else %}

## 2. Response time

```sql response_time
select enquiries_measured, median_first_response_minutes
from reports.response_time_month
where client_id = {{client}}
    and to_char(month, 'YYYY-MM') = {{report_month}}
```

```sql response_time_source
select
    string_agg(distinct source, '; ') as source,
    to_char(max(pulled_at) at time zone 'Australia/Sydney', 'DD Mon YYYY') as pulled_on
from reports.response_time_month
where client_id = {{client}}
    and to_char(month, 'YYYY-MM') = {{report_month}}
```

{% if data="response_time" %}

{% table data="response_time" /%}

{% table data="response_time_source" %}
    {% dimension value="source" /%}
    {% dimension value="pulled_on" title="Pulled on" /%}
{% /table %}

{% /if %}
{% else %}
No data for this month
{% /else %}

## 3. Reviews

```sql reviews
select review_count_end, average_rating, new_reviews
from reports.reviews_month
where client_id = {{client}}
    and to_char(month, 'YYYY-MM') = {{report_month}}
```

```sql reviews_source
select
    string_agg(distinct source, '; ') as source,
    to_char(max(pulled_at) at time zone 'Australia/Sydney', 'DD Mon YYYY') as pulled_on
from reports.reviews_month
where client_id = {{client}}
    and to_char(month, 'YYYY-MM') = {{report_month}}
```

{% if data="reviews" %}

{% table data="reviews" /%}

{% table data="reviews_source" %}
    {% dimension value="source" /%}
    {% dimension value="pulled_on" title="Pulled on" /%}
{% /table %}

{% /if %}
{% else %}
No data for this month
{% /else %}

## 4. Business Profile actions

```sql profile_actions
select calls, website_clicks, direction_requests
from reports.profile_actions_month
where client_id = {{client}}
    and to_char(month, 'YYYY-MM') = {{report_month}}
```

```sql profile_actions_source
select
    string_agg(distinct source, '; ') as source,
    to_char(max(pulled_at) at time zone 'Australia/Sydney', 'DD Mon YYYY') as pulled_on
from reports.profile_actions_month
where client_id = {{client}}
    and to_char(month, 'YYYY-MM') = {{report_month}}
```

{% if data="profile_actions" %}

{% table data="profile_actions" /%}

{% table data="profile_actions_source" %}
    {% dimension value="source" /%}
    {% dimension value="pulled_on" title="Pulled on" /%}
{% /table %}

{% /if %}
{% else %}
No data for this month
{% /else %}

## 5. AI clicks

AI Overviews and AI Mode clicks combined, by page. Google gives no query breakdown. The data starts on 18 May 2026.

```sql ai_clicks
select page, clicks, impressions
from reports.ai_clicks_month
where client_id = {{client}}
    and to_char(month, 'YYYY-MM') = {{report_month}}
order by clicks desc
```

```sql ai_clicks_source
select
    string_agg(distinct source, '; ') as source,
    to_char(max(pulled_at) at time zone 'Australia/Sydney', 'DD Mon YYYY') as pulled_on
from reports.ai_clicks_month
where client_id = {{client}}
    and to_char(month, 'YYYY-MM') = {{report_month}}
```

{% if data="ai_clicks" %}

{% table data="ai_clicks" /%}

{% table data="ai_clicks_source" %}
    {% dimension value="source" /%}
    {% dimension value="pulled_on" title="Pulled on" /%}
{% /table %}

{% /if %}
{% else %}
No data for this month
{% /else %}

## 6. Work done this month

```sql work_done
select done_on, item, link
from reports.work_log
where client_id = {{client}}
    and to_char(done_on, 'YYYY-MM') = {{report_month}}
order by done_on
```

```sql work_done_source
select
    string_agg(distinct source, '; ') as source,
    to_char(max(pulled_at) at time zone 'Australia/Sydney', 'DD Mon YYYY') as pulled_on
from reports.work_log
where client_id = {{client}}
    and to_char(done_on, 'YYYY-MM') = {{report_month}}
```

{% if data="work_done" %}

{% table data="work_done" /%}

{% table data="work_done_source" %}
    {% dimension value="source" /%}
    {% dimension value="pulled_on" title="Pulled on" /%}
{% /table %}

{% /if %}
{% else %}
No data for this month
{% /else %}

---

These are your own records. We don't promise enquiries, rankings or revenue.
