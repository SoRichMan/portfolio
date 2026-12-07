# Automation Pack 1 — Lead Capture & CRM Sync

**Turn every website lead into a managed CRM contact — automatically.**

When someone fills out a form on your website, this workflow:
1. Captures the lead (name, email, company, message)
2. Validates & cleans the data
3. Pushes it into your CRM (HubSpot / Notion / Google Sheets — pick one)
4. Sends an instant welcome email
5. Notifies your team (Slack / email)

Set it up once. Never lose a lead again.

---

## What's Included

| File | Purpose |
|------|---------|
| `n8n/lead-capture-crm.json` | n8n workflow — import directly |
| `make/lead-capture-crm.blueprint.json` | Make.com blueprint — import directly |
| `docs/SETUP.md` | Step-by-step setup guide |
| `docs/VARIABLES.md` | Every variable you need to replace |

## Requirements

- An **n8n** instance (cloud or self-hosted) **or** a **Make.com** account
- A CRM destination: HubSpot (free tier works), Notion, or Google Sheets
- A form source: your website form, Tally, Typeform, or any webhook sender
- An email sender: Gmail, or any SMTP / email API

## Quick Start (n8n)

1. Open your n8n → **Workflows** → **Import from File** → select `n8n/lead-capture-crm.json`
2. Open `docs/VARIABLES.md` and replace the placeholders:
   - `YOUR_WEBHOOK_PATH` → your form's webhook URL
   - `YOUR_CRM_API_KEY` → your CRM credentials
   - `YOUR_TEAM_EMAIL` / `YOUR_SLACK_WEBHOOK`
3. Activate the workflow. Done.

## Quick Start (Make.com)

1. Make.com → **Scenarios** → **Import Blueprint** → select `make/lead-capture-crm.blueprint.json`
2. Reconnect the modules to your own accounts (Make requires manual auth per module)
3. Set the variables listed in `docs/VARIABLES.md`
4. Turn the scenario **On**.

## Customization Ideas

- Add a scoring step (lead quality 1-10) before CRM push
- Route enterprise leads (company size > 100) to a separate pipeline
- Auto-attach the lead's source (UTM params) for attribution
- Add a second "thank you" email 3 days later (drip)

## Support & Customization

This pack is a starting point. Need it wired to your exact stack, or want extra steps added?

→ [Hire me on Fiverr](https://www.fiverr.com/ifubin) · [Portfolio](https://sorichman.github.io/portfolio/)

I build and customize n8n / Make.com automations — fast, documented, with support.

---

**License:** Single-use license per purchaser. You may modify for your own business. Resale or redistribution not allowed.

© 2026 SoRichMan Automation Packs