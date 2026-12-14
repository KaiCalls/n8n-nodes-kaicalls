# Call outcomes to Google Sheets

[Download the workflow](https://raw.githubusercontent.com/KaiCalls/n8n-nodes-kaicalls/main/examples/call-log/KaiCalls-Sheets.json) · [Sheet headers](Calls.csv) · [Set up KaiCalls](https://www.kaicalls.com/?utm_source=github&utm_medium=workflow&utm_campaign=kc_sheets_replay_v1&utm_content=guide)

This example uses built-in n8n nodes and the KaiCalls REST API. It requires no community package. It can fill a missed row or refresh a late summary while a call is in the rolling window. Use a new, dedicated sheet with one writer and no overlapping executions.

Import KaiCalls-Sheets.json in n8n. This template reads one business. It never places a call or contacts a lead.

1. Import Calls.csv into an access-restricted Google Sheet and name the tab Calls. Keep the headers exactly as supplied.
2. In n8n, set the business ID in List recent calls. Add one HTTP Header Auth credential to both HTTP nodes. The header name is Authorization and the value is Bearer followed by a space and your KaiCalls API key. Use a single-business key restricted to calls:read.
3. Connect Google Sheets OAuth in Update call log and replace the spreadsheet ID. Confirm the tab is Calls and match on CallID. A summary may include personal data. Use only where authorized and limit access to both n8n and the sheet.
4. Test manually with an approved test business. Check that running twice updates the existing row. Publish only after checking this works in your environment. The hourly schedule is initially inactive.

The sheet contains reported call status and summary, not inferred bookings or revenue. The two-hour rolling window refreshes recent results. A saturated page of 100 stops the run. This is for low volume, not archival use. Extended outages, summaries finalized after two hours and failed runs can leave gaps. One list read plus one detail read per unique recent call each run. Review execution failures. No historical backfill. Only the links in this guide carry campaign tags. The workflow contains no marketing telemetry.

## Verification

Run `node test.mjs` with Node 20 or later. The tests execute both embedded transformations on fixtures and check workflow wiring against expected request and sheet parameters. They do not simulate n8n scheduling, Google OAuth or a real Sheets write. Regenerate the template with `node build.mjs`.

Checked against the KaiCalls GET route src/app/api/v1/calls/route.ts (Git blob ade995e364d6d1140aef2bc82accfc8a582181e1). The list omits summary, which is why the workflow separately fetches each record. See https://www.kaicalls.com/docs/api

Checked upstream n8n files in https://github.com/n8n-io/n8n/tree/master/packages/nodes-base/nodes

- Google/Sheet/v2/actions/sheet/appendOrUpdate.operation.ts (blob 969630db6fdd7b4f6561371da148804012db21c1)
- Google/Sheet/v2/actions/sheet/commonDescription.ts (blob 54b919a4fd05be320d5f268dc4954c4937de1063)
- HttpRequest/V3/Description.ts (blob c89a1d14c138798017175c3079253fa5b891ff2f)
