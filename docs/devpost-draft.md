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
It calls the Teamwork Graph API to retrieve related Jira work, and uses
`rovo:mcp` to expose the same actions through Atlassian's MCP server.

The Rovo agent can explain the brief conversationally and, on confirmation,
post an issue-only triage handoff. The private brief is computed separately
for each viewer, so the handoff does not copy potentially restricted
decision text or links into a shared Jira comment.

## Try it

- Judge installation URL: **[insert production Forge sharing link]**
- Testing instructions: **[insert accessible README / testing instructions URL]**
- Public YouTube demo (under five minutes): **[insert URL]**
- MCP endpoint for the deployed app: **[insert endpoint and authorization notes]**
- Project source, if shared: **[insert URL if approved]**

## Development disclosure to review before submission

Jason accepted the Decision Context concept as the entry. An AI coding
assistant drafted the local implementation, tests, and written materials.
Before submission, confirm the build and disclosure satisfy the Official Rules'
entrant-created, original-work, and sole-ownership requirements. The rules
do not explicitly address AI-written code; don't treat silence as approval.
