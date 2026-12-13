# Decision Context — Devpost review copy

Prepared for Jason's review. The demo video is recorded but not uploaded.
Add its public URL only after Jason approves publication.

**Tagline:** See what was decided before you triage a Jira issue.

**Category:** Apps for Software Teams

**Bonus prizes targeted:** Best Agents – Rovo/Assignable agents; Best app
with Atlassian MCP; Best apps with Teamwork Graph integration.

## Inspiration

When a new Jira issue revisits an old decision, the people triaging it
often have to reconstruct the story from closed issues, comments, and
Confluence pages. In our demo, a webhook retry can cause a duplicate
refund, but the team has already decided how to make retries safe.
We wanted the next person to find that decision before proposing a new one.

## What it does

Decision Context puts a source-linked brief in the Jira issue view. It
surfaces relevant Confluence decisions and resolved Jira work, names owners
or assignees when available, explains why results matched, and shows linked
work. Click **Refresh** to rebuild the brief as the current viewer.

The Rovo agent can explain the brief and, after explicit confirmation, post
it as a Jira comment. The app rebuilds the brief using the poster's access.
The comment contains decision titles and links, owners, linked work,
prior-comment pointers, and attribution. It does not copy the body text
of Confluence pages or earlier Jira comments.

## How we built it

The app runs on Atlassian Forge. A native UI Kit issue panel, a Rovo agent,
and Forge actions share a backend that calls Jira and Confluence as the
invoking user. It ranks related work using issue links, labels, and text
matches. A Teamwork Graph curated query adds connected Jira work, and the
panel falls back to Jira links if Graph is unavailable. A Forge
`rovo:mcp` module exposes the decision search as a connected-app tool in
Rovo Studio. External MCP over OAuth is disabled on the demo site.

## Challenges

Teamwork Graph worked in the development tunnel but failed in hosted
production. Production logs pointed to the optional relationship-kind
filter in the Graph query. Omitting that filter kept the documented
relationship kinds and restored results on the hosted panel.

We also had to distinguish links people can open in their browser from API
gateway URLs. The backend now resolves the Jira site URL before building
source links. Tests cover permission filtering, link generation, and the
Jira fallback.

## Accomplishments

- Verified a fresh judge-link installation for Jira and Confluence.
- Refreshed the hosted PAY-3 brief and saw PAY-1 labeled as a Teamwork Graph blocker.
- Posted a full brief from Rovo and verified its links and attribution in Jira.
- Discovered and invoked **Search related decisions** from a separate Rovo Studio draft agent.

## What we learned

A source-linked summary is most useful when people can verify where every
claim came from. It also helps to separate read and write paths: reading
the brief is permission-scoped, while sharing it to the issue is an
explicit action. Finally, a successful tunnel test is not a substitute for
testing a fresh installation against the hosted production runtime.

## What's next

Test with larger decision libraries and more varied permissions, improve
relevance when labels are sparse, and make it easier for triagers to
flag a missed or outdated decision.

## Built with

Atlassian Forge, Forge UI Kit, Jira, Confluence, Rovo agents and actions,
Teamwork Graph, Forge MCP modules, JavaScript, React, and Node.js.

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
