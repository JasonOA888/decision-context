# Decision Context privacy notice

Decision Context runs on Atlassian Forge. It uses Forge-hosted compute only.
It does not store data outside Atlassian, use app-owned persistent storage,
or send data to third parties. The Forge manifest declares no remotes,
external egress permissions, or remote compute.

To prepare a triage brief, the app reads Jira issues, links, comments, and the
current user's Jira display name; Confluence decision titles, search excerpts,
and owner display names; and related Jira work from Teamwork Graph. These
requests run as the invoking user and are subject to Atlassian access checks.
The app processes the results on demand and does not keep a separate copy.

If a user confirms posting, Decision Context saves the brief as a Jira comment
under that user's account. The comment includes the poster's display name and
may include decision titles and links, owners or assignees, linked work, and
links to prior Jira comments. It does not quote Confluence page text or prior
comment text. People who can read the destination Jira comment can see the
information copied into it, even if they cannot open a linked source. Jira's
normal comment access, editing, deletion, and retention rules apply.

The Rovo agent and its connected tools use Atlassian services. External MCP
client access is disabled on the Codegeist test site.
