# Public enquiry API

`POST /api/v1/enquiries` creates a manufacturing or repair enquiry. Requests use `Content-Type: application/json`, an allowed `Origin`, and an `Idempotency-Key` header containing a UUID v4. Send the same key and unchanged request after a timeout. Use a new key for a new job.

## New mould

```json
{
  "service": "new",
  "customer": {
    "name": "Sample Buyer",
    "phone": "+1 202-555-0101",
    "email": "buyer@example.test",
    "company": "Example Tooling"
  },
  "industry": "mixer-grinder-juicer",
  "sourcePage": "/request-quote",
  "component": "Mixer housing",
  "requirements": "Review the part fit and release before finalizing the tooling.",
  "timeline": "Design review next month",
  "manufacturing": {
    "volume": "Small first run",
    "material": "P20",
    "componentDimensions": "220 × 140 × 80 mm",
    "cavityRequirement": "One cavity",
    "additionalRequirements": "Quote scope to be confirmed after review."
  }
}
```

## Existing mould repair

```json
{
  "service": "repair",
  "customer": {
    "name": "Sample Buyer",
    "phone": "+1 202-555-0101"
  },
  "component": "Mixer housing mould",
  "repair": {
    "damage": "Flash has appeared around the parting line.",
    "urgency": "soon",
    "dimensions": "420 × 300 × 260 mm",
    "weight": "190 kg",
    "productionImpact": "Production is intermittent",
    "additionalDetails": "The symptom started after a tool change."
  }
}
```

Both services require customer name, phone and component. Manufacturing requires a description of 10–2000 characters. Repair requires an issue of 10–2000 characters and one urgency from `planning`, `soon`, or `production-stopped`. Urgency helps TMS assess the enquiry. Public route and industry values come from the site registry. Email, company, source, industry and remaining technical fields are optional. A supplied `contactWebsite` honeypot must be empty. All objects reject additional keys. See the validation schema for exact input lengths.

## Responses

```json
{
  "success": true,
  "reference": "TMS-7A13-BA20-662D-C7F2",
  "message": "Your enquiry has been received."
}
```

```json
{
  "success": false,
  "requestId": "cb90f074-f71e-4db0-9d2f-cf4d3a157f8b",
  "error": {
    "code": "INVALID_FIELDS",
    "message": "Check the highlighted details and try again.",
    "fields": {
      "repair.urgency": "Choose the urgency of the repair."
    }
  }
}
```

| HTTP status | Meaning |
|---|---|
| 201 | Enquiry and outbox event committed |
| 200 | Existing reference returned for an unchanged retry within 24 hours |
| 400 | Invalid JSON or missing/malformed idempotency key |
| 403 | Origin check failed |
| 408 | The body did not finish within five seconds |
| 409 | Key reused with changed details or expired |
| 413 | Body exceeds 12 KiB |
| 415 | Unsupported media type or encoding |
| 422 | Invalid fields or filled honeypot |
| 429 | Shared or client rate limit reached. Honor `Retry-After` |
| 500 | Unexpected failure. Retry unchanged if a result is uncertain |
| 503 | Online intake is paused, or the database or submission service is temporarily unavailable |

Responses include `X-Request-Id` and `Cache-Control: no-store`. Contact and tooling data remain server-side.
