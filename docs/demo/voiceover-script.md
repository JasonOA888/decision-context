# Decision Context: voice-over

About two minutes. Record each numbered take separately. The scene labels and timings are for reference; read only the paragraphs. “PAY-3” is “pay three.”

## 1. The duplicate refund · 0:00–0:17

> A payments team is about to fix duplicate refunds. The payment provider retried a webhook, and now the team needs to figure out how to stop a second refund. The thing is, they already decided how to handle this months ago. Nobody on the ticket remembers where.

## 2. PAY-3 panel and Refresh · 0:17–0:36

> This is PAY-3, the Jira issue. I open Decision Context and find the earlier Jira work, the Confluence decision, and who owned each one. There’s even a link to the old Jira comment. When I hit Refresh, the panel checks the sources again using the access I already have.

## 3. Confluence decision · 0:36–0:52

> Here’s the original decision in Confluence. It says to reuse the same idempotency key every time the webhook retries. In plain English: if we’ve already issued a refund for that key, return the existing result. Don’t send another refund. I can read the rationale right there.

## 4. Teamwork Graph blocker · 0:52–1:04

> Back in Jira, Teamwork Graph shows that PAY-1 is blocking this issue. That’s the payment ledger lookup. So now I know what we decided and what still has to happen before this ticket can move.

## 5. Rovo approval and Jira comment · 1:04–1:28

> If I’m already in Rovo, I can ask the Decision Context agent for the same brief. To share it, I ask Rovo to post a comment. It asks me to confirm PAY-3 first. Once I approve, the comment appears on the issue with links, owners, and the blocker. It doesn’t copy the Confluence page into Jira.

## 6. Judge link and fresh install · 1:28–1:47

> To try it, a site admin opens the install link, picks a site, and includes Confluence alongside Jira. Here’s PAY-3 again after a fresh install.
>
## 7. Close on PAY-3 and the repository URL · 1:47–2:02

> The panel’s back, and I can still get to the same decision from the issue. I built this because it’s frustrating to redo work just because nobody can find the first conversation.
