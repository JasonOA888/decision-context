# Decision Context

Decision Context gives software teams a short, source-linked brief before
they triage a Jira issue. It surfaces labeled Confluence decisions, relevant
resolved Jira work, and related work from Teamwork Graph, so a triager can
see what was decided, who owns it, and what to read next without opening a
pile of tabs.

**Status:** Deployed to Forge development and production, with both installed
in Jira and Confluence on the [Codegeist test site](https://jasonli-codegeist.atlassian.net). Start
with the seeded [triage issue (PAY-3)](https://jasonli-codegeist.atlassian.net/browse/PAY-3).
The judge installation link is pending the required distribution details, and
the demo video has not been uploaded. The Codegeist 2026
submission deadline is December 22, 2026 at 20:00 UTC.

## How it works

- **Jira issue panel:** Open **Decision Context** in the current work item.
  The panel loads immediately; **Refresh** reruns the searches. It shows up
  to three ranked sources with match reasons, owner or assignee if available,
  excerpts, and links. A resolved issue is labeled as related work, not proof
  of a decision.
- **Shared Forge backend:** The resolver and Rovo tools call the same service.
  It uses Jira REST v3 and Confluence REST/CQL, scores direct links above
  shared labels and keyword matches, and pulls recent Jira comments and
  Confluence owner names for top candidates. Searches use a bounded first
  page (up to 20 candidates per source), not a complete index.
- **Teamwork Graph:** The isolated adapter calls the Preview
  `jiraWorkItemHierarchy` curated query using the current issue's ARI. It
  adds parent, child, blocker, and other linked work to Jira REST links.
  If Confluence or the graph is unavailable, the remaining data still loads
  and the panel names the unavailable source.
- **Rovo agent and MCP:** Both expose the same issue lookup, decision search,
  and confirmed comment action. Tools run as the invoking user; the app
  doesn't copy source text, links, owner names, or other cross-resource
  evidence into a Jira comment. The shareable comment is an issue-only
  triage brief with a pointer to the per-viewer panel. Nothing is posted on
  issue creation; open the panel or ask the agent during triage.

## Local development

Use Node.js 24.22.1 or later in the 24.x release line.

```sh
npm ci
npm run build
npm test
npm run lint:forge
```

The local build checks both JavaScript entry points. Forge deploy bundles
the sources declared in `manifest.yml`; it does not deploy `dist/`. Unit
tests mock Atlassian APIs and do not require a site or credentials. Forge lint
may need an authenticated CLI and a registered app ID.

## Deploy and generate the judge link

Do this only after the developer account and site access are ready:

1. [Set up Forge and log in](https://developer.atlassian.com/platform/forge/getting-started/)
   using the app owner's Atlassian developer account and CLI API token. Do not
   commit a token, set it inline in shell history, or include it in a demo.
2. The manifest already has the registered `app.id`. Do not register it again
   unless intentionally creating a separate app. In the project directory,
   run `npm run lint:forge` and `npm exec -- forge deploy -e development`.
3. On a test site where you have admin access, run `npm exec -- forge install`
   for Jira first, then for Confluence on the same site. Enable Rovo and allow
   the app's Teamwork Graph Jira work item scope if required. Use the
   [sample data](docs/demo-seed.md) and verify each live path before sharing.
4. Deploy to production with `npm exec -- forge deploy -e production`. In
   **Developer Console → Distribution**, [enable Sharing](https://developer.atlassian.com/platform/forge/distribute-your-apps/),
   copy the installation URL, and test it as a non-contributor site admin.
   Replace the placeholder in the [Devpost draft](docs/devpost-draft.md).

## Judge walkthrough

1. **Installation link:** Pending sharing setup. Forge requires a public
   vendor name, support contact, and privacy policy URL before generating the link.
   As a site admin, open the link, choose your Jira site, then connect
   Confluence to the same installation from the sharing flow or **Manage
   apps**. Accept the declared scopes. Use a Jira site with Rovo enabled for
   the agent and MCP portions.
2. Seed [the demo issue and decisions](docs/demo-seed.md), open the new
   Jira issue, and select **Decision Context**. Check that the brief links
   to the earlier resolved issue and decision page and shows why each
   matched. Click **Refresh** and open the source links.
3. Verify that **Linked work** includes an entry marked **Teamwork Graph**.
   A fallback Jira link alone isn't evidence that the graph call worked.
4. Ask the **Decision Context** agent `Brief me on the decisions behind PAY-11`
   (use your actual issue key). Check the citations. Ask it to post the
   shareable brief, confirm the exact key, and verify the comment on that issue.
5. For the MCP check, have a site or org admin enable the read tools for this
   installation in **Atlassian Administration → Apps → Sites → your site →
   Connected apps**. Then connect a supported MCP client over HTTP to
   `https://mcp.atlassian.com/forge/<appId>` using the deployed app ID, authorize
   as a test user, and call **Get Jira issue context** or **Search related
   decisions** with the same key. See the
   [Forge MCP walkthrough](https://developer.atlassian.com/platform/forge/build-a-hello-world-rovo-mcp/).

## Codegeist category and Forge usage

**Apps for Software Teams.** The panel, resolver, service, Rovo agent and
tools all run on Forge, with Jira/Confluence/Teamwork Graph integrations.
Targets: **Best Agents**, **Best app with Atlassian MCP**, and **Best apps
with Teamwork Graph integration**. These are targets, not verified eligibility;
the deployed demo should prove each feature. No Marketplace bonus is planned.

## Submission drafts

[Demo script](docs/demo-script.md) · [Seed data](docs/demo-seed.md) ·
[Devpost draft](docs/devpost-draft.md) · [Official rules](https://codegeist2026.devpost.com/rules)
