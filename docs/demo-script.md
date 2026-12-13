# Codegeist demo script — target 4:20

Record the real installed app on a seeded demo site. Use only fictional
data, hide tabs and credentials, and avoid unlicensed media. Do not describe
a bonus path as working unless it succeeds on the recording site.
The full-brief Rovo post worked on PAY-3. The hosted production panel
showed PAY-1 as a blocker from Teamwork Graph. If Teamwork Graph is
unavailable during recording, show the Jira links fallback instead.

| Time | On screen | Narration |
| --- | --- | --- |
| 0:00–0:25 | Open the new “Prevent duplicate webhook refunds on retry” issue. | “This looks like a fresh bug, but the team has already made a decision about retries. The rationale is in Confluence, and the implementation lives in an older Jira issue.” |
| 0:25–1:25 | Open **Decision Context**. Highlight the ranked results, match reasons, and owner. Open the decision link and return. Click **Refresh**. | “The Jira issue panel gives triagers the decision, its owner, and the source. It distinguishes the explicit Confluence decision from resolved Jira work and shows why each matched.” |
| 1:25–2:00 | Show the older resolved issue and linked comment; return to **Linked work** and point out the Teamwork Graph label. | “This comment explains how the team used idempotency keys. The app also queries Teamwork Graph for connected work, including the ledger dependency, and falls back to Jira links if the graph can't respond.” |
| 2:00–3:05 | Ask the Decision Context Rovo agent to brief the issue. Show the citations, then ask it to post, confirm the issue key, and approve the action. Show the Jira comment and attribution line. | “Rovo finds the same evidence. When I confirm posting, the app checks what I can see and shares the decision titles, owners, linked work, and links to prior comments. It doesn't quote Confluence page text.” |
| 3:05–3:55 | In Rovo Studio, show **Search related decisions** under **Connected apps → Decision Context**. Add it to a draft agent and use **Test** to run it on the same issue. | “The Forge MCP module also makes this read tool available to other Rovo agents in Studio. Here's the same search through a draft agent, without any external OAuth connection.” |
| 3:55–4:20 | End on the issue panel, with a short Forge architecture title card. | “Decision Context runs on Forge. It gives software teams a way to see what was decided, who owns it, and which source to read before triage.” |

After Jason approves publication, upload the final video publicly on YouTube
and add its link to the Devpost draft. Do not submit without approval.
