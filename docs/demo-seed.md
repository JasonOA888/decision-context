# Demo site seed

Use a test site with Jira and Confluence. Everything below is fictional.
Create a Jira project named **Payments** with key `PAY` and a Confluence
space named **Payments Engineering**. The keys below are examples; substitute
the assigned keys everywhere, including in comments and Rovo prompts.

## Jira

| Example key | Summary | Status | Labels | Description |
| --- | --- | --- | --- | --- |
| PAY-2 | Payment ledger lookup | To Do | ledger | Confirm the ledger can look up an existing refund by its idempotency key. |
| PAY-8 | Refund idempotency rollout | Done (set resolution to Fixed if the workflow permits) | webhooks, refunds | Make webhook refund retries idempotent so a repeated delivery cannot create duplicate ledger entries. |
| PAY-11 | Prevent duplicate webhook refunds on retry | To Do | webhooks, refunds | We can receive the same refund webhook more than once. Before implementing retries, find the earlier decision, owner, and work that may block this issue. |
| PAY-14 | Update office signage | Done | facilities | Archive the previous floor plan. |

- Assign PAY-8 and PAY-11 to two available test accounts if possible.
- On PAY-8, add a comment: “Decision: reuse the original idempotency key for
  each webhook retry. Return the existing refund if the ledger already has
  that key; do not write a second refund.”
- Link PAY-11 to PAY-8 with **relates to**. Link PAY-11 to PAY-2 with
  **is blocked by**. Verify the Graph query actually returns linked work
  before filming; freshly created records may take time to appear in indexes.

## Confluence

Create **Decision: reuse idempotency keys for webhook refunds** with labels
`decision` and `refunds`. Assign a test user as the page owner.

> **Decision:** Reuse the original idempotency key on every refund webhook
> retry. If the ledger has already recorded a refund for that key, return
> the existing result instead of creating a new ledger entry.
>
> **Why:** Providers redeliver webhooks during timeouts and connection resets.
> Delivery retries should not change the financial outcome.
>
> **Related work:** PAY-8 (earlier rollout), PAY-2 (ledger lookup) and
> PAY-11 (new retries issue). Insert links to those Jira issues.

Optional access check: add a different, highly relevant decision page in a
restricted space and label it `decision`. Compare the briefs for a user who
can read it and one who can't. The resulting Jira handoff comment should
contain no content, links or owners from the restricted page.
