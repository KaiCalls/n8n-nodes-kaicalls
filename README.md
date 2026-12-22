<p align="center">
  <a href="https://www.kaicalls.com/developers?utm_source=github&utm_medium=readme">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/KaiCalls/n8n-nodes-kaicalls/main/assets/hero-dark.webp">
      <img src="https://raw.githubusercontent.com/KaiCalls/n8n-nodes-kaicalls/main/assets/hero-light.webp" alt="KaiCalls. Phone calls in your n8n. Start a workflow when Kai finishes a call or picks up a new lead." width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/n8n-nodes-kaicalls"><img src="https://img.shields.io/npm/v/n8n-nodes-kaicalls?style=flat-square&color=2563EB&label=npm" alt="npm version"></a>
  <img src="https://img.shields.io/badge/n8n-community_node-111827?style=flat-square" alt="n8n community node">
  <img src="https://img.shields.io/badge/license-MIT-111827?style=flat-square" alt="MIT license">
</p>

Kai answers and makes phone calls for businesses. These nodes bring his calls and leads into n8n, so a finished call can land in Slack, your CRM or a spreadsheet.

## Install

In n8n, open **Settings**, then **Community Nodes**, then **Install**, and enter:

```text
n8n-nodes-kaicalls
```

## Connect

1. [Create a KaiCalls API key](https://www.kaicalls.com/dashboard/settings/api-keys?utm_source=github&utm_medium=readme). Give it `agents:read`, `calls:read` and `leads:read`. Add `leads:write` if you want to create leads.
2. In n8n, add a **KaiCalls API** credential and paste the key. n8n checks it for you.

## The nodes

| Node | What it does |
|---|---|
| **KaiCalls: Call Completed** | Starts a workflow when a call finishes |
| **KaiCalls: New Lead Created** | Starts a workflow when a new lead comes in |
| **KaiCalls: Lead** | Adds a lead to KaiCalls |

Both triggers check KaiCalls on a schedule that you set, and pass each call or lead along once. If your key covers several businesses, enter a Business ID in the node.

## Try one of these

- **Finished call to Slack.** Call Completed, then Slack. Post the summary to your team.
- **Web form to KaiCalls.** Your form's trigger, then KaiCalls: Lead.
- **New lead to your CRM.** New Lead Created, then HubSpot, Airtable or whatever you use.
- **Call log in Google Sheets.** [Import the ready-made workflow](https://github.com/KaiCalls/n8n-nodes-kaicalls/tree/main/examples/call-log). It uses only built-in nodes and fills in rows it missed.

## Keep it private

Call summaries, phone numbers and leads are your customers' details. Keep your API key in n8n's credential, never in a workflow you share.

## Work on the nodes

```bash
git clone https://github.com/KaiCalls/n8n-nodes-kaicalls.git
cd n8n-nodes-kaicalls
npm install
npm run dev
```

## Not using n8n?

| You use | Get |
|---|---|
| Claude, ChatGPT, Cursor or another MCP client | [kaicalls-mcp](https://github.com/KaiCalls/kaicalls-mcp) |
| JavaScript or TypeScript | [`npm install kaicalls`](https://www.npmjs.com/package/kaicalls) |
| Python | [`pip install kaicalls`](https://pypi.org/project/kaicalls/) |
| WordPress | [KaiCalls AI Intake](https://wordpress.org/plugins/kaicalls-ai-intake/) |

Questions? Email [support@kaicalls.com](mailto:support@kaicalls.com). MIT licensed.
