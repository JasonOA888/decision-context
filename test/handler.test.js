import assert from 'node:assert/strict';
import test from 'node:test';
import { handler } from '../src/index.js';

test('loads the Forge resolver and dispatches getBrief with the panel context', async () => {
  await assert.rejects(handler({
    call: { functionKey: 'getBrief', payload: { issueKey: 'PAY-3' } },
    context: { extension: { issue: { key: 'invalid' } } },
  }), /Provide a Jira issue key/);
});
