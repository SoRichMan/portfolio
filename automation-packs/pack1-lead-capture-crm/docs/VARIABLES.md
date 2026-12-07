# Variables to Replace

Search for these placeholders in the workflow files and replace them with your values.

| Placeholder | Where | What to put |
|-------------|-------|-------------|
| `YOUR_WEBHOOK_PATH` | n8n Webhook node / Make webhook | A unique URL path, e.g. `my-site-leads-2026` |
| `YOUR_CRM_API_KEY` | Push to CRM node | HubSpot Private App Token, Notion token, etc. |
| `YOUR_SENDER_EMAIL` | Welcome email node | The email address leads will see as sender |
| `YOUR_WEBSITE` | Welcome email body | Your website URL (for the CTA button) |
| `YOUR_SLACK_WEBHOOK` | Notify Team node | Slack Incoming Webhook URL (optional) |
| `YOUR_TEAM_EMAIL` | (alt. notification) | Team email if using email instead of Slack |

## Where each appears

**n8n** (`n8n/lead-capture-crm.json`):
- `YOUR_WEBHOOK_PATH` → Lead Webhook node → `path`
- `YOUR_CRM_API_KEY` → Push to CRM node → Authorization header
- `YOUR_SENDER_EMAIL` → Send Welcome Email node → `fromEmail`
- `YOUR_WEBSITE` → Send Welcome Email node → HTML body
- `YOUR_SLACK_WEBHOOK` → Notify Team node → `webhookUrl`

**Make.com** (`make/lead-capture-crm.blueprint.json`):
- Same placeholders, in the corresponding module parameters.

## Notion CRM variant (if you choose Notion)

Replace the HubSpot HTTP node with:
- **Method:** POST
- **URL:** `https://api.notion.com/v1/pages`
- **Headers:**
  - `Authorization: Bearer YOUR_NOTION_TOKEN`
  - `Notion-Version: 2022-06-28`
  - `Content-Type: application/json`
- **Body:**
```json
{
  "parent": { "database_id": "YOUR_NOTION_DB_ID" },
  "properties": {
    "Name": { "title": [{ "text": { "content": "{{ $json.name }}" } }] },
    "Email": { "email": "{{ $json.email }}" },
    "Company": { "rich_text": [{ "text": { "content": "{{ $json.company }}" } }] },
    "Message": { "rich_text": [{ "text": { "content": "{{ $json.message }}" } }] }
  }
}
```
Create the database with columns: Name (title), Email (email), Company (text), Message (text).

## Google Sheets variant (if you choose Sheets)

Replace the CRM node with a **Google Sheets** node:
- Operation: **Append Row**
- Document: your leads spreadsheet
- Sheet: leads tab
- Columns mapped from: `email`, `name`, `company`, `message`, `received_at`
- Authenticate with your Google account (OAuth in n8n credentials)