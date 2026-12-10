# Optional acquisition measurement

GA4 is off by default. Configure a real web stream's `GA4_MEASUREMENT_ID` and a Measurement Protocol `GA4_API_SECRET` only in the approved production environment. The secret stays on the server. Indexable production and both settings are required. Preview and development omit the preference UI and the collection API returns 404. The optional `GA4_ALLOWED_CAMPAIGNS` lists approved lowercase slugs separated by commas. Use campaign names that contain no personal or customer information.

The footer offers an explicit opt-in. The browser writes the preference when chosen and stores a random tab client ID, session timestamp, first eligible landing path, coarse referrer category and allowlisted campaign fields after opt-in. When a first-time visitor opts in on a later page, the landing field reflects the page on which analytics started. Browser storage restrictions can prevent tracking. Opt-out stops collection and clears analytics session data in that tab. The application loads no GA browser script or advertising cookies.

| Event | Trigger |
| --- | --- |
| `quote_form_start` | First edit in an enquiry form instance |
| `service_cta_click` | Click to a manufacturing service or generic/new quote destination |
| `repair_assessment_click` | Click to the repair service or a preselected repair quote |
| `phone_click`, `whatsapp_click` | Click on an approved contact link when configured |
| `enquiry_submission_error` | An attempted backend submission fails or cannot be confirmed |
| `generate_lead` | The backend returns 201 or replays a stored 200 with a valid reference |

The application stores a local SHA-256 digest of the saved reference only to deduplicate that tab across retries and refreshes. Neither the digest nor the reference is transmitted. Closing or clearing the tab removes that deduplication state. Events have best-effort delivery, no retry queue and no impact on enquiry confirmation. Use event counts for reporting. The minimal engagement value included for GA4 delivery does not measure time on site. Opt-in and repeated use across separate tabs can produce independent sessions.

The API accepts validated first-party event names, exact route paths and enumerated attribution categories, then sends a constrained Measurement Protocol payload. It sends no customer name, contact details, raw referrer, full marketing URL, form values, request ID or quotation contents. Google advertising consent fields are denied. PostgreSQL enquiry records contain submitted business details for assessment and follow-up according to the form notice. Acquisition data remains separate from those records.

## Property and report setup

1. Create the GA4 property and web stream in an owner-controlled account. Create a Measurement Protocol secret for this stream and place it in the hosting environment. Review any advertising and data sharing settings.
2. Review collection purposes, retention, user choice and the contact/privacy notice with the owner before enabling measurement. For the public collection endpoint, set appropriate hosting rate controls and review unwanted traffic. Request input from the responsible privacy adviser where required.
3. Register relevant event-scoped custom dimensions such as `landing_page`, `referring_source`, `utm_source`, `utm_medium`, `utm_campaign`, `service_category` and `industry_category`. Use these custom dimensions for attribution reports from the first-party event stream.
4. Mark `generate_lead` as a key event. In Events or Explore, compare starts, errors and leads by service, industry, landing path and campaign. Monitor phone and WhatsApp clicks separately from submitted leads.
5. Opt in on a controlled production visit, submit an agreed test enquiry, and check the corresponding report. Verify the payload in the browser Network tab. Annotation and filtering decisions belong to the property owner.

The local browser verification used isolated PostgreSQL and intercepted analytics delivery. Live Google reports depend on a real configured property. [Google Measurement Protocol](https://developers.google.com/analytics/devguides/collection/protocol/ga4)
