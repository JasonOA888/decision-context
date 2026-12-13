# Decision Context — Devpost draft

Draft only. Before publication, review the code and claims with Jason, replace
all placeholders, and keep only the bonus claims backed by the deployed demo.

**Tagline:** See what was decided before you triage a Jira issue.

**Category:** Apps for Software Teams

**Bonus prizes targeted:** Best Agents – Rovo/Assignable agents; Best app
with Atlassian MCP; Best apps with Teamwork Graph integration.

## What it does

A new Jira issue often revisits an old decision, but the reason behind it
may live in a Confluence page or a closed issue. Decision Context pulls that
history into the Jira issue view. Open the panel to see the highest-signal
matches, who owns them, why they matched, and links to the original sources.
Refresh to check for new evidence.

## How it meets the technology requirement

Decision Context is a Forge app with a native Jira issue panel, hosted
resolver, and Rovo agent. The backend searches Jira and Confluence with the
viewer's permissions. It ranks candidates using links, labels, and keywords.
It calls Teamwork Graph for related Jira work. The Forge `rovo:mcp` module
exposes its actions as connected-app tools in Rovo Studio; we tested the
read-only decision search from a separate draft agent. External MCP over
OAuth is not enabled on the demo site.

The Rovo agent explains the brief and can post it after confirmation. The
app rebuilds the brief using the posting user's access and puts the decision
titles and links, owners, linked work, and prior-comment links in Jira.
The comment names the poster and does not quote Confluence page text.

**Verification before submission:** The hosted production panel and Refresh
worked, including the PAY-1 blocker from Teamwork Graph without a tunnel.
Rovo Studio connected-app search
worked in an earlier test. The Rovo agent posted the full brief on PAY-3,
and we verified the Jira and Confluence links and the prior-comment pointer.
Recheck the demo paths before recording or submitting.

## Try it

- Judge installation URL: [Install Decision Context](https://developer.atlassian.com/console/install/ebd17a65-2f2b-4e44-813a-51bf361873c9?signature=AYABeMwg9uJb%2BDZT9xTI04MMxbMAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBfIqWLjBHwk%2BCPZGulhoIswAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDDnikCw65UzudePhAgIBEIA71pOePa5IhLTNJ385ti%2BdGHSaNlwoVjZtXJcus9rw3N1GnSEFqQPMsCa5ZPkx0xNZkCOiQMPa1a0qQwoAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgEsEv2S%2FjOTwKZvphzmHRSDAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMwqSlvCJH4wmM90akAgEQgDudb%2FYJFHov%2B4KpNQsjRM5Gt5Bbsj0nAlFnOkOZnwvEXo%2B8W%2B0FhMoxCkQpsEkUxQRZGR8%2B4t33dvQevQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAd%2BIcuGaFko7eTEM76rg51AAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy0M9dOrXB3sgIBqiMCARCAOzfDpwfjgzs9AaKZX7nQ3H1Smji1ICkKM0QUTtPppoXY7ztxu6AVfPih6bj8QfjyyCpRejNfdTmM6NkDAgAAAAAMAAAQAAAAAAAAAAAAAAAAAMQwSfJAaVqCQYcU6%2BkE%2Bsr%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIVHmWy2ZwOU%2B%2BogoTmTOZcVNCshs%2BjyJrHXEsur3kq%2Fpq7awAOvUhA%2BAklOv%2F6MR%2BXOeOLguZB0BAsLuxHZP1Myt4%3D&product=jira&product=confluence)
- Testing instructions: [README testing guide](https://github.com/JasonOA888/decision-context#what-id-check-first)
- Public YouTube demo (under five minutes): **[insert URL]**
- Project source: [Decision Context on GitHub](https://github.com/JasonOA888/decision-context)

### What I'd check first

Open the judge link as a site admin, choose **Get app**, select your site,
include Confluence, and click **Install**. A fresh production install
through this flow succeeded for Jira and Confluence on the demo site.

Seed the demo issue and open the Decision Context panel. Click **Refresh**,
open the Jira and Confluence citations, and look for the **Teamwork Graph**
label on linked work. Then ask the Decision Context agent for the same brief
and approve a test post. In Jira, check the links, owners, and attribution.
In Rovo Studio, add **Search related decisions** from **Connected apps** and
run it against the seeded issue from a draft agent.

## Development disclosure to review before submission

Jason accepted the Decision Context concept as the entry. An AI coding
assistant drafted the local implementation, tests, and written materials.
Before submission, confirm the build and disclosure satisfy the Official Rules'
entrant-created, original-work, and sole-ownership requirements. The rules
do not explicitly address AI-written code; don't treat silence as approval.
