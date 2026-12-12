# WS4 research: Google Places API (New) and ABN Lookup

Checked: 12 Dec 2026

Answers WS4 question 5 in `plans/2027-launch/ws4-outbound.md`.

## Method

- Ran `/last30days` (v4.10.0, local engine, agent-written `--plan`, `LAST30DAYS_NATIVE_SEARCH=1`). Sources were Reddit and Hacker News only, and no ScrapeCreators credits were spent. It returned 7 Reddit threads and 17 HN stories, none about Places pricing or ABN Lookup. The only nearby signal was a [r/googlecloud thread (2 Dec 2026)](https://www.reddit.com/r/googlecloud/comments/1yazk1p/google_sent_me_to_collections_20min_vertex_ai/) about a budget alert that fired 10 hours late on a C$76K bill. Raw file: `~/Documents/Last30Days/google-places-api-new-pricing-field-masks-and-caching-terms-abn-lookup-web-services-raw-v3.md`.
- Facts below come from primary docs:
  - Google: the `.md.txt` versions of the [Places SKU details](https://developers.google.com/maps/billing-and-pricing/sku-details/places), [price list](https://developers.google.com/maps/billing-and-pricing/pricing), [Text Search](https://developers.google.com/maps/documentation/places/web-service/text-search), [Nearby Search](https://developers.google.com/maps/documentation/places/web-service/nearby-search), [place types](https://developers.google.com/maps/documentation/places/web-service/place-types) and [Places policies](https://developers.google.com/maps/documentation/places/web-service/policies) pages, plus the [Maps Platform ToS](https://cloud.google.com/maps-platform/terms) and [Service Specific Terms](https://cloud.google.com/maps-platform/terms/maps-service-terms).
  - ABR: the [web services page](https://abr.business.gov.au/Tools/WebServices), [method docs](https://abr.business.gov.au/Documentation/WebServiceMethods), [JSON page](https://abr.business.gov.au/json/), the live WSDL, and the data.gov.au CKAN API.

## Findings: Google Places API (New)

### Pricing and free monthly caps

Prices are USD per 1,000 billable events, global price list. Each SKU has its own free cap per billing account per month, and volume tiers aggregate across all projects on the billing account.

| SKU | Category | Free cap / month | Cap to 100k | 100k–500k |
|---|---|---|---|---|
| Text Search Essentials (IDs Only) | Essentials | **Unlimited** | – | – |
| Text Search Pro | Pro | 5,000 | $32.00 | $25.60 |
| Text Search Enterprise | Enterprise | 1,000 | $35.00 | $28.00 |
| Text Search Enterprise + Atmosphere | Enterprise | 1,000 | $40.00 | $32.00 |
| Nearby Search Pro | Pro | 5,000 | $32.00 | $25.60 |
| Nearby Search Enterprise | Enterprise | 1,000 | $35.00 | $28.00 |
| Nearby Search Enterprise + Atmosphere | Enterprise | 1,000 | $40.00 | $32.00 |
| Place Details Essentials (IDs Only) | Essentials | Unlimited | – | – |
| Place Details Essentials | Essentials | 10,000 | $5.00 | $4.00 |
| Place Details Pro | Pro | 5,000 | $17.00 | $13.60 |
| Place Details Enterprise | Enterprise | 1,000 | $20.00 | $16.00 |
| Place Details Enterprise + Atmosphere | Enterprise | 1,000 | $25.00 | $20.00 |

- **Billing is per successful request, not per result.** One Text Search page of up to 20 places is one event. A request is billed at the **highest SKU among the fields in its field mask**.
- Nearby Search has no IDs-only SKU (Pro is its minimum). Nearby Search returns at most 20 results (`maxResultCount` 1–20) and has no pagination.
- Text Search returns at most **60 results across all pages**: 20 per page via `pageSize` (which replaces the deprecated `maxResultCount`), then `pageToken` = previous `nextPageToken`.

### Which fields trigger which SKU (web service, Text/Nearby Search use the `places.` prefix)

- **Text Search Essentials (IDs Only):** `places.id`, `places.name` (the resource name `places/PLACE_ID`), `places.attributions`, `places.consumerAlert`, `places.movedPlace`, `places.movedPlaceId`, `nextPageToken`. **`places.displayName` is not in this tier; it triggers Pro.**
- **Pro (Text Search):**
  - `places.displayName`, `places.formattedAddress`, `places.shortFormattedAddress`, `places.addressComponents`, `places.postalAddress`, `places.location`, `places.viewport`, `places.plusCode`
  - `places.businessStatus`, `places.types`, `places.primaryType`, `places.primaryTypeDisplayName`
  - `places.googleMapsUri`, `places.googleMapsLinks`, `places.photos`, `places.pureServiceAreaBusiness`, `places.timeZone`, `places.utcOffsetMinutes`, `places.searchUri`, and others
- **Enterprise:**
  - `places.websiteUri`, `places.nationalPhoneNumber`, `places.internationalPhoneNumber`
  - `places.rating`, `places.userRatingCount`
  - `places.priceLevel`, `places.priceRange`, `places.regularOpeningHours`, `places.currentOpeningHours`, `places.regularSecondaryOpeningHours`, `places.currentSecondaryOpeningHours`, `places.transitStation`
- **Enterprise + Atmosphere:** `places.reviews`, `places.reviewSummary`, `places.editorialSummary`, `places.generativeSummary`, `places.paymentOptions`, `places.parkingOptions`, and the amenity flags.
- So the plan's fields `websiteUri`, `nationalPhoneNumber`, `rating` and `userRatingCount` are all **Enterprise**: $35 per 1,000 requests (each up to 20 places) after 1,000 free per month.

### Terms on storage and caching

- **Place ID: store indefinitely.** Policies page: "The place ID ... is exempt from the caching restrictions. You can therefore store place ID values indefinitely." Service Specific Terms A.3, "Google ID Caching", allows caching `place_id` "in accordance with its Documentation".
- **Latitude/longitude: up to 30 consecutive calendar days** for Places (Service Specific Terms B.15.3, last modified 9 Dec 2026).
- **Everything else: no caching.** ToS 3.2.3(b) says "Customer will not cache Google Maps Content except as expressly permitted". 3.2.3(a)(iii) says do not "**copy and save business names, addresses, or user reviews**".
- Other ToS clauses that matter for WS4 (ToS last modified 26 Aug 2026):
  - 3.2.3(c)(vii): no use of Google Maps Content "to improve machine learning and artificial intelligence models, including to train, test, validate or fine-tune the models".
  - 3.2.3(d)(iii): no use "in a listings or directory service or to create or augment an advertising product".
  - B.15.1: Places content may be used without a Google Map. B.15.2: it must not be used with a non-Google map.
- Attribution: Google Maps attribution is required when Places content is displayed. Internal-only use shows nothing to users.

### Place types relevant to the ICP

Place types exist for `electrician`, `plumber`, `roofing_contractor` and `general_contractor`. **There is no solar, battery or HVAC type**, so use `textQuery` (for example `"solar installer Penrith NSW"`) with `regionCode: "AU"` and a `locationRestriction` rectangle, not `includedType`.

## Findings: ABN Lookup web services (ABR)

- **Free:** "Access to the ABN Lookup web services is free of charge." To register, read the limitations and the user guide, accept the [web services agreement](https://abr.business.gov.au/Tools/WebServicesAgreement), and submit the form. The ABR then **emails an authentication GUID**.
- **Registration is suspended today.** The agreement and registration page reads: "Web service registrations have been temporarily suspended. The bulk ABN Lookup dataset is still available for download on data.gov.au. If you would like to register ... please check back in a few days." A maintenance window also runs from 4 pm Sat 12 Dec to 1 pm Sun 13 Dec (AEDT).
- **Limits:** no rate limit or quota is published. Documented limits are functional: you cannot update ABNs, and name search defaults to 200 results (`maxSearchResults`). The agreement allows suspension "to protect our interests" and termination with 30 days' notice. Details "may subsequently be withdrawn ... to protect the privacy of an individual". The service is provided "as is, as available".
- **Endpoints (document style):** `https://abr.business.gov.au/abrxmlsearch/AbrXmlSearch.asmx`. RPC style: `https://abr.business.gov.au/abrxmlsearchRPC/abrxmlsearch.asmx`. Both support SOAP and HTTP GET/POST and return XML. Parameter names below come from the live WSDL.
  - `GET .../AbrXmlSearch.asmx/SearchByABNv202001?searchString={abn}&includeHistoricalDetails=N&authenticationGuid={guid}`. This is the latest version. It includes business names, DGR and ACNC details, and Approved Worker Entity Fund details.
  - `GET .../AbrXmlSearch.asmx/ABRSearchByNameAdvancedSimpleProtocol2017?name=&postcode=&legalName=&tradingName=&businessName=&activeABNsOnly=Y&NSW=&SA=&ACT=&VIC=&WA=&NT=&QLD=&TAS=&authenticationGuid=&searchWidth=typical|narrow&minimumScore=50-100&maxSearchResults=`. This is the documented latest. The WSDL also lists **`ABRSearchByNameAdvancedSimpleProtocol2023`**, which has the same parameters minus `tradingName` and is not yet in the method docs.
  - The `ABRSearchByNameAdvanced*` names without `SimpleProtocol` are SOAP-only. The search-with-filters methods (`SearchByPostcode`, `SearchByABNStatus` and so on) return ABNs only.
  - Errors come back inside a 200 XML `<exception>` element, for example "The GUID entered is not recognised as a Registered Party".
- **JSON (limited, JSONP):**
  - `https://abr.business.gov.au/json/AbnDetails.aspx?abn={abn}&callback={fn}&guid={guid}`
  - `.../json/AcnDetails.aspx?acn=&callback=&guid=`
  - `.../json/MatchingNames.aspx?name=&maxResults=10&callback=&guid=`
  - The response is `cb({...})` with fields `Abn`, `AbnStatus`, `AbnStatusEffectiveFrom`, `Acn`, `AddressDate`, `AddressPostcode`, `AddressState`, `BusinessName[]`, `EntityName`, `EntityTypeCode`, `EntityTypeName`, `Gst`, `Message`. This was checked live with a dummy GUID. Errors arrive in `Message` with HTTP 200. Strip the `cb(` wrapper before `JSON.parse`.
- **Fallback while registration is suspended:** the [ABN Bulk Extract](https://data.gov.au/data/dataset/abn-bulk-extract) on data.gov.au, licence CC BY 3.0 AU, last updated 8 Dec 2026. It comes as XML ZIPs (`public_split_1_10.zip`, `public_split_11_20.zip`) and contains ABN, status, entity type, legal name, business and trading names, state and postcode, ACN, GST and DGR. It has no street address, phone or email.
- **Where processed:** ABN Lookup is run by the Australian Business Registrar (Australian Government), in Australia.

## Exact facts for the TypeScript build

```text
POST https://places.googleapis.com/v1/places:searchText
Headers: Content-Type: application/json
         X-Goog-Api-Key: ${GOOGLE_PLACES_API_KEY}
         X-Goog-FieldMask: places.id,nextPageToken           <- IDs Only, unlimited free
Body:    {"textQuery":"solar installer Penrith NSW","regionCode":"AU","languageCode":"en",
          "pageSize":20,"locationRestriction":{"rectangle":{"low":{...},"high":{...}}}}
Paging:  {"pageToken":"<nextPageToken>", ...same body}  (max 60 results total)

Qualify (per place, only for leads worth it):
GET https://places.googleapis.com/v1/places/{placeId}
X-Goog-FieldMask: id,displayName,websiteUri,nationalPhoneNumber,rating,userRatingCount,businessStatus
  -> Place Details Enterprise ($20/1k after 1,000 free)
or one Text Search with places.id,places.displayName,places.websiteUri,places.rating,places.userRatingCount
  -> Text Search Enterprise ($35/1k requests, but 20 places per request)
```

- No default field list exists. Omitting `X-Goog-FieldMask` is an error, and `*` bills at the highest SKU. **Never use `*`.**
- A Place Details field mask has no `places.` prefix. Text Search and Nearby Search masks need it.
- Field names: `places.displayName.text`, `websiteUri`, `nationalPhoneNumber`, `internationalPhoneNumber`, `rating` (number), `userRatingCount` (int), `businessStatus` (`OPERATIONAL` | `CLOSED_TEMPORARILY` | `CLOSED_PERMANENTLY`).
- Cost guard: set per-SKU daily quotas in Google Cloud console (APIs & Services → Places API (New) → Quotas). Budget alerts can lag by hours.
- D1: store `place_id` only. Hold `displayName`, `websiteUri`, `rating` and `userRatingCount` in memory for the run. Business name and website in the CRM must come from ABR (`EntityName`/`BusinessName`) or the installer's own site, never from Places.

## Where each provider processes data (for the privacy policy)

| Provider | Entity / country | Location |
|---|---|---|
| Google Maps Platform (Places API) | Google LLC, USA | Google infrastructure; no region choice for Places |
| ABN Lookup | Australian Business Registrar, Australia | Australia |
| ABN Bulk Extract | data.gov.au, Australia | Downloaded and processed on our own infrastructure |

## What changed since the 13 Dec 2026 report

The 13 Dec 2026 report assumed: only place_id stored per Maps terms 3.2.3; ABN Lookup with a free GUID.

1. **Place ID storage is confirmed, and the clause reference is more precise.** Indefinite storage comes from Service Specific Terms A.3 and the Places policies page. ToS 3.2.3 is the restriction itself: no caching (b) and no copying business names or addresses (a)(iii). So CRM columns `business`, `website`, `suburb` and similar must be filled from ABR or the business's site, not copied from Places. Lat/lng may be held for up to 30 days.
2. **Discovery can be free.** Text Search with `X-Goog-FieldMask: places.id,nextPageToken` is the IDs-Only SKU with an **unlimited** free cap. Asking for `displayName` alone moves the request to Pro ($32 per 1,000).
3. **Qualifying fields are Enterprise.** `websiteUri`, `nationalPhoneNumber`, `rating` and `userRatingCount` all trigger Enterprise (1,000 free per month, then $35 per 1,000 Text Search requests or $20 per 1,000 Place Details). Fetching them through Text Search (20 places per request) is cheaper than per-place Place Details when most results in a page are kept.
4. **No solar or HVAC place types exist**, so search with `textQuery` and expect up to 60 results per query.
5. **ABN Lookup GUID registration is temporarily suspended as of 12 Dec 2026.** The GUID is still free. Basem should retry in a few days. Meanwhile the weekly ABN Bulk Extract (CC BY 3.0 AU) can back an offline name-to-ABN match. Its attribution must appear wherever ABR data is published.
6. ToS 3.2.3(c)(vii) bars using Maps content to "train, test, validate or fine-tune" AI models. That makes sending Places fields to a free LLM tier that trains on inputs (Gemini free, Kimi) a risk. This is a further reason to put lead data only through Haiku 5.5 (see `2026-12-ws4-models.md`).

## Open questions

- Does the email finding "review gap vs top two nearby" count as "creating content based on Google Maps Content" (3.2.3(c)) or as use "outside the Services" (3.2.3(a)) when it is quoted in an email? A screenshot or snapshot of Google ratings in outreach may need attribution or legal review. This is for WS3.
- Is a lead CRM a "listings or directory service" (3.2.3(d)(iii))? Probably not, since it is internal and not published, but confirm.
- When will ABR reopen GUID registration? Is there an undisclosed rate limit? The ABR publishes none. Throttle to about 1 request per second and add backoff.
- Should the name search use the 2023 method, which is in the WSDL but undocumented, or the documented 2017 one? The 2017 method is the safe default.
- Basem: link the billing account, then set per-SKU quotas (for example Text Search Enterprise at 30 per day) before the key goes into GitHub secrets.
