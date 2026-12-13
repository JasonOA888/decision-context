import assert from 'node:assert/strict';
import test from 'node:test';
import { adfText, issueKey, rankDecisions } from '../src/brief.js';
import { createService } from '../src/service.js';
import { loadGraphLinks } from '../src/teamwork-graph.js';

const origin = 'https://example.atlassian.net';
const cloudId = '13c6457e-69c5-4ad4-880a-dbdd77ef39f2';
const doc = (text) => ({
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
});
const current = {
  id: '101',
  key: 'PAY-11',
  self: `${origin}/rest/api/3/issue/101`,
  fields: {
    summary: 'Prevent duplicate webhook refunds',
    description: doc('Retries can initiate the same refund twice.'),
    status: { name: 'Open' },
    labels: ['webhooks', 'x" OR labels IS NOT EMPTY'],
    issuelinks: [{
      type: { outward: 'is blocked by' },
      outwardIssue: { key: 'PAY-8', fields: { summary: 'Refund idempotency rollout' } },
    }],
  },
};
const prior = {
  key: 'PAY-8',
  fields: {
    summary: 'Refund idempotency rollout',
    labels: ['webhooks'],
    resolution: { name: 'Fixed' },
    assignee: { displayName: 'Sam Lee' },
  },
};
const response = (value, status = 200) => new Response(JSON.stringify(value), { status });
const route = (parts, ...values) => parts.reduce((path, part, index) =>
  path + part + (index < values.length ? encodeURIComponent(values[index]) : ''), '');

function fixture({ graphDenied = false, confluenceDenied = false, linkedWorkDenied = false, gatewayIssueUrl = false } = {}) {
  const calls = [];
  const user = {
    async requestJira(path, options) {
      calls.push({ path, options });
      if (path.startsWith('/rest/api/3/issue/PAY-11?')) {
        return response(gatewayIssueUrl
          ? { ...current, self: `https://api.atlassian.com/ex/jira/${cloudId}/rest/api/3/issue/101` }
          : current);
      }
      if (path === '/rest/api/3/serverInfo') return response({ baseUrl: origin });
      if (path === '/rest/api/3/myself') return response({ displayName: 'Avery Chen' });
      if (path === '/rest/api/3/issue/PAY-8?fields=summary') return response(prior);
      if (path === '/rest/api/3/issue/PAY-2?fields=summary') {
        return linkedWorkDenied ? response({}, 403) : response({ key: 'PAY-2', fields: { summary: 'Payment ledger' } });
      }
      if (path === '/rest/api/3/search/jql') return response({ issues: [prior] });
      if (path.startsWith('/rest/api/3/issue/PAY-8/comment?')) {
        return response({ comments: [{ id: '9', body: doc('Decision: enforce idempotency on retries.') }] });
      }
      if (path === '/rest/api/3/issue/PAY-11/comment' && options.method === 'POST') {
        return response({ id: '55' }, 201);
      }
      return response({}, 404);
    },
    async requestConfluence(path) {
      calls.push({ path });
      if (confluenceDenied) return response({}, 403);
      if (path.startsWith('/wiki/rest/api/search?')) {
        return response({ results: [{
          content: { id: '13', title: 'Decision: deduplicate webhook refunds' },
          excerpt: '<em>Webhook</em> retries must use one key &amp; one ledger entry.',
        }] });
      }
      if (path === '/wiki/api/v2/pages/13') return response({ id: '13', ownerId: 'account-1' });
      if (path === '/wiki/api/v2/users-bulk') {
        return response({ results: [{ accountId: 'account-1', displayName: 'Nora Tan' }] });
      }
      return response({}, 404);
    },
    async requestTeamworkGraph(query, variables, operationName) {
      calls.push({ query, variables, operationName });
      if (graphDenied) return response({ errors: [{ message: 'Permission denied' }] });
      return response({ data: { jiraWorkItemHierarchy: { edges: [
        { node: { key: 'PAY-8', title: 'Refund idempotency rollout' } },
        { node: { key: 'PAY-2', title: 'Payment ledger' } },
      ] } } });
    },
  };
  return { service: createService(user, route, { cloudId }), calls };
}

test('ranks high-signal candidates, deduplicates and excludes unrelated records', () => {
  const make = (id, key, title) => ({ id, key, title, kind: 'Resolved Jira work' });
  const issue = { title: 'Webhook retries', description: '', labels: [], linkedWork: [{ key: 'PAY-8' }] };
  const ranked = rankDecisions(issue, [
    make('x', 'PAY-1', 'Migrate database'),
    make('b', 'PAY-2', 'Webhook retries'),
    make('a', 'PAY-8', 'Refund ledger'),
    make('a', 'PAY-8', 'Webhook refunds'),
  ]);
  assert.deepEqual(ranked.map(({ title }) => title), ['Webhook refunds', 'Webhook retries']);
  assert.deepEqual(ranked[0].reasons, ['linked to this issue', 'matching terms: webhook']);
});

test('builds the brief from permission-scoped Jira, Confluence, and Graph responses', async () => {
  const { service, calls } = fixture();
  const brief = await service.getBrief('pay-11');
  assert.deepEqual(brief.sources, { jira: true, confluence: true, graph: true });
  assert.deepEqual(brief.decisions.map(({ id, owner }) => [id, owner]), [
    ['jira:PAY-8', 'Sam Lee'], ['confluence:13', 'Nora Tan'],
  ]);
  assert.equal(brief.decisions[0].commentUrl, `${origin}/browse/PAY-8?focusedCommentId=9`);
  assert.equal(brief.decisions[1].excerpt, 'Webhook retries must use one key & one ledger entry.');
  assert.equal(brief.decisions[1].url, `${origin}/wiki/pages/viewpage.action?pageId=13`);
  assert.deepEqual(brief.issue.linkedWork.map(({ key, source }) => [key, source]), [
    ['PAY-8', 'Teamwork Graph'], ['PAY-2', 'Teamwork Graph'],
  ]);
  assert.equal(brief.issue.linkedWork[0].relation, 'is blocked by');
  assert.equal(calls.find(({ query }) => query).variables.id, `ari:cloud:jira:${cloudId}:issue/101`);
  assert.match(calls.find(({ query }) => query).query, /title:\s*summary/);
  assert.match(calls.find(({ query }) => query).query, /jiraWorkItemHierarchy\(id: \$id, first: 10\)/);
  assert.equal(calls.find(({ query }) => query).operationName, 'decisionContext_linkedWork');
  const { jql } = JSON.parse(calls.find(({ path }) => path === '/rest/api/3/search/jql').options.body);
  assert.match(jql, /labels = "webhooks"/);
  assert.doesNotMatch(jql, /labels IS NOT EMPTY/);
});

test('continues with Jira when Confluence search and Graph are denied', async (t) => {
  const log = t.mock.method(console, 'error', () => {});
  const { service } = fixture({ graphDenied: true, confluenceDenied: true });
  const brief = await service.getBrief('PAY-11');
  assert.deepEqual(brief.sources, { jira: true, confluence: false, graph: false });
  assert.deepEqual(brief.decisions.map(({ id }) => id), ['jira:PAY-8']);
  assert.deepEqual(brief.issue.linkedWork.map(({ source }) => source), ['Jira']);
  assert.equal(JSON.parse(log.mock.calls[0].arguments[1]).status, 200);
});

test('logs the Graph HTTP status, correlation IDs, and complete GraphQL errors', async (t) => {
  const log = t.mock.method(console, 'error', () => {});
  const errors = [{ message: 'Forbidden', path: ['jiraWorkItemHierarchy'], extensions: { code: 'FORBIDDEN' } }];
  const user = {
    requestTeamworkGraph: async () => new Response(JSON.stringify({ errors }), {
      status: 403, headers: { 'x-request-id': 'request-1', 'atl-traceid': 'trace-1' },
    }),
  };
  assert.equal(await loadGraphLinks(user, cloudId, '101'), null);
  assert.deepEqual(JSON.parse(log.mock.calls[0].arguments[1]), {
    status: 403, traceId: 'trace-1', requestId: 'request-1', errors, message: null,
  });
});

test('requires target confirmation and posts a source-linked ADF brief as the current user', async () => {
  const { service, calls } = fixture();
  await assert.rejects(service.postBrief('PAY-11', 'PAY-8'), /confirmed issue key/);
  assert.equal(calls.length, 0);
  const posted = await service.postBrief('PAY-11', 'pay-11');
  assert.equal(posted.url, `${origin}/browse/PAY-11?focusedCommentId=55`);
  assert.ok(calls.some(({ path }) => path === '/rest/api/3/myself'));
  const { body } = JSON.parse(calls.at(-1).options.body);
  assert.equal(body.version, 1);
  assert.match(adfText(body), /PAY-11. Status: Open/);
  assert.match(adfText(body), /Refund idempotency rollout — Assignee: Sam Lee/);
  assert.match(adfText(body), /Decision: deduplicate webhook refunds — Owner: Nora Tan/);
  assert.match(adfText(body), /PAY-2: Payment ledger/);
  assert.match(adfText(body), /Generated by Decision Context for Avery Chen; open the panel for the full view$/);
  assert.doesNotMatch(adfText(body), /enforce idempotency|must use one key/);
  const links = body.content.flatMap(({ content }) => content.flatMap(({ marks = [] }) =>
    marks.map(({ attrs }) => attrs.href)));
  assert.deepEqual(links, [
    `${origin}/browse/PAY-8`, `${origin}/browse/PAY-8?focusedCommentId=9`,
    `${origin}/wiki/pages/viewpage.action?pageId=13`, `${origin}/browse/PAY-8`,
    `${origin}/browse/PAY-2`,
  ]);
});

test('restores Jira decision, linked work, and comment links when the action has only a gateway issue URL', async () => {
  const { service, calls } = fixture({ gatewayIssueUrl: true });
  const posted = await service.postBrief('PAY-11', 'PAY-11');
  const post = calls.find(({ options, path }) => options?.method === 'POST' && path.endsWith('/comment'));
  const links = JSON.parse(post.options.body).body.content.flatMap(({ content }) =>
    content.flatMap(({ marks = [] }) => marks.map(({ attrs }) => attrs.href)));
  assert.ok(links.includes(`${origin}/browse/PAY-8`));
  assert.ok(links.includes(`${origin}/browse/PAY-2`));
  assert.ok(links.includes(`${origin}/browse/PAY-8?focusedCommentId=9`));
  assert.equal(posted.url, `${origin}/browse/PAY-11?focusedCommentId=55`);
});

test('does not post denied source evidence or linked work the poster cannot read', async () => {
  const { service, calls } = fixture({ confluenceDenied: true, linkedWorkDenied: true });
  await service.postBrief('PAY-11', 'PAY-11');
  assert.ok(calls.some(({ path }) => path === '/rest/api/3/issue/PAY-2?fields=summary'));
  const { body } = JSON.parse(calls.at(-1).options.body);
  assert.match(adfText(body), /PAY-8/);
  assert.doesNotMatch(adfText(body), /PAY-2|Nora Tan|deduplicate webhook refunds/);
});

test('rejects non-keys and preserves spacing between ADF blocks', async () => {
  assert.equal(issueKey('PAY-1 OR project = PAY'), null);
  const { service, calls } = fixture();
  await assert.rejects(service.readIssue('PAY-1?fields=*all'), /Provide a Jira issue key/);
  assert.equal(calls.length, 0);
  assert.equal(adfText({ content: [
    { type: 'paragraph', content: [{ type: 'text', text: 'web' }, { type: 'text', text: 'hook' }] },
    { type: 'paragraph', content: [{ type: 'text', text: 'retry' }] },
  ] }), 'webhook retry');
});
