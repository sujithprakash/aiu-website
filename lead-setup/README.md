# Connect the lead form (about 5 minutes)

1. Create a Google Sheet in the account that should own the leads.
2. Open **Extensions > Apps Script**, replace everything with `Code.gs`, and set `NOTIFY`.
3. **Deploy > New deployment > Web app**. Execute as **Me**; access **Anyone**. Approve the permissions.
4. Copy the URL ending in `/exec` into `endpoint` in `assets/config.js`.
5. Submit one test lead and check the **Leads** tab.

Do not upload the `lead-setup` folder to the live site.

## Campaign links

Ad link, with menus hidden:

    https://YOUR-SITE/dba.html?lp=1&utm_source=google&utm_medium=cpc&utm_campaign=dba-launch

Use `mba.html` or `ms.html` for the other programs. Without `lp=1` the page shows the normal menu.
The `source` column shows which form or button produced the lead. UTM values and Google, Meta and Microsoft click IDs are saved with each lead.

## Conversion tracking

Set `gtm` in `assets/config.js`. Trigger on the custom event `generate_lead` (it carries `program`).
It fires once, after a lead is saved. Opening `thank-you.html` directly does not fire it, so use the
event and not a page-view rule. Add your consent banner first if your audience requires one.
