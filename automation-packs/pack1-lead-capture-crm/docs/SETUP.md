# Setup Guide — Lead Capture & CRM Sync

Follow this guide once. After that, every website lead flows into your CRM automatically.

**Time needed:** ~20 minutes (n8n) or ~30 minutes (Make.com)

---

## Part A — n8n (recommended, fastest)

### A1. Import the workflow
1. Open your n8n (cloud.app.n8n.cloud or self-hosted)
2. Click **Workflows** → **Import from File**
3. Select `n8n/lead-capture-crm.json`
4. The workflow "Lead Capture → CRM Sync" appears

### A2. Set the webhook URL
1. Open the **Lead Webhook** node
2. Change `path` from `YOUR_WEBHOOK_PATH` to something unique, e.g. `my-site-leads`
3. Copy the **Production URL** shown (looks like `https://your-n8n.com/webhook/my-site-leads`)

### A3. Point your website form here
- **If your form posts JSON:** set the form's action/endpoint to the webhook URL above
- **If your form is Tally/Typeform:** use their "Webhook" integration → paste the URL
- **If you use a custom site:** send a POST with `{ "name": "...", "email": "...", "company": "...", "message": "..." }`

### A4. Connect your CRM
The default node targets **HubSpot**. Two options:

**Option 1 — HubSpot (free):**
1. Get a Private App Token: HubSpot → Settings → Integrations → Private Apps
2. In the **Push to CRM** node, replace `YOUR_CRM_API_KEY` with your token
3. Done

**Option 2 — Notion:**
1. Replace the CRM node with an **HTTP Request** node
2. URL: `https://api.notion.com/v1/pages`
3. Header: `Authorization: Bearer YOUR_NOTION_TOKEN`, `Notion-Version: 2022-06-28`
4. Body: create a page in your leads database (see `VARIABLES.md`)

**Option 3 — Google Sheets:**
1. Replace the CRM node with a **Google Sheets** node → "Append Row"
2. Map: Email, Name, Company, Message, Date

### A5. Configure the welcome email
1. Open **Send Welcome Email**
2. Set `fromEmail` to your sending address
3. In n8n Credentials, add your SMTP (Gmail: use an App Password)
4. Replace `YOUR_WEBSITE` in the email body with your site URL

### A6. (Optional) Team notification
1. Create a Slack Incoming Webhook: api.slack.com/messaging/webhooks
2. Paste it into **Notify Team** → `webhookUrl`
3. Or delete this node and reconnect "Send Welcome Email" → "Respond OK"

### A7. Activate
1. Click **Active** toggle (top right)
2. Submit a test form → check your CRM + inbox

---

## Part B — Make.com

> Make.com requires manual re-authentication per module after import. This is normal.

1. **Scenarios** → **Import Blueprint** → select `make/lead-capture-crm.blueprint.json`
2. Open each module (they show a ⚠️ until connected):
   - **Webhooks: Custom webhook** → click, copy the hook URL
   - **HTTP: Push to CRM** → set URL + Authorization header with your key
   - **Email** → connect your email provider
   - **Slack** → paste your webhook URL (or delete the module)
3. Wire the modules in order (drag connections between them)
4. Turn the scenario **On** (slider top-right)
5. Test with a form submission

---

## Testing Checklist

- [ ] Submit a valid form → lead appears in CRM
- [ ] Welcome email arrives
- [ ] Team notification fires
- [ ] Submit an invalid email → rejected with error, nothing pushed to CRM
- [ ] Check n8n **Executions** tab for any errors

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Webhook returns 404 | Workflow not **Active**, or wrong path |
| CRM push 401 | API key wrong/expired, or missing `Bearer ` prefix |
| Email not sent | SMTP credentials not configured in n8n |
| Form gets no response | Check the "Respond" node is the last connected node |

---

Need it wired to your exact stack? → [Hire me on Fiverr](https://www.fiverr.com/ifubin)