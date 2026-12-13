import { adfText, clip, commentDocument, issueKey, plainExcerpt, rankDecisions, words } from './brief.js';
import { loadGraphLinks } from './teamwork-graph.js';

const issueFields = 'summary,description,status,assignee,labels,issuelinks,resolution';
const accept = { Accept: 'application/json' };
const jsonHeaders = { ...accept, 'Content-Type': 'application/json' };

async function json(response) {
  if (!response.ok) throw new Error(`Atlassian request failed (HTTP ${response.status}).`);
  return response.json();
}

function siteOrigin(...urls) {
  for (const url of urls) {
    try {
      const { origin, protocol } = new URL(url);
      if (protocol === 'https:' && origin !== 'https://api.atlassian.com') return origin;
    } catch {
      continue;
    }
  }
  return null;
}

function decisionTerms(issue) {
  return words(`${issue.title} ${issue.labels.join(' ')} ${issue.description}`).slice(0, 6);
}

function safeLabels(labels) {
  return labels.filter((label) => /^[a-z0-9_-]{1,50}$/i.test(label)).slice(0, 4);
}

function normalizeIssue(raw, origin, id) {
  const fields = raw.fields ?? {};
  const key = issueKey(raw.key) ?? id;
  const linkedWork = (fields.issuelinks ?? []).flatMap((link) => {
    const target = link.outwardIssue ?? link.inwardIssue;
    const targetKey = issueKey(target?.key);
    if (!targetKey) return [];
    return [{
      key: targetKey,
      title: target.fields?.summary,
      relation: link.outwardIssue ? link.type?.outward : link.type?.inward,
      url: origin ? `${origin}/browse/${targetKey}` : null,
      source: 'Jira',
    }];
  });
  return {
    id: raw.id,
    key,
    title: clip(fields.summary, 160),
    description: clip(adfText(fields.description), 420),
    status: fields.status?.name ?? 'Unknown',
    owner: fields.assignee?.displayName ?? null,
    labels: fields.labels ?? [],
    resolution: fields.resolution?.name ?? null,
    url: origin ? `${origin}/browse/${key}` : null,
    linkedWork,
  };
}

export function createService(user, route, context = {}) {
  async function readIssue(value) {
    const key = issueKey(value);
    if (!key) throw new Error('Provide a Jira issue key, such as PROJ-123.');
    const raw = await json(await user.requestJira(
      route`/rest/api/3/issue/${key}?fields=${issueFields}`, { headers: accept },
    ));
    let origin = siteOrigin(context.siteUrl, raw.self);
    if (!origin) {
      try {
        const info = await json(await user.requestJira(route`/rest/api/3/serverInfo`, { headers: accept }));
        origin = siteOrigin(info.baseUrl);
      } catch {
        origin = null;
      }
    }
    return normalizeIssue(raw, origin, key);
  }

  async function jiraDecisions(issue, terms) {
    const clauses = [
      ...terms.map((term) => `text ~ "${term}"`),
      ...safeLabels(issue.labels).map((label) => `labels = "${label}"`),
    ];
    const linkedKeys = issue.linkedWork.map((item) => item.key).slice(0, 20);
    if (linkedKeys.length) clauses.push(`key in (${linkedKeys.join(', ')})`);
    if (!clauses.length) return [];

    const result = await json(await user.requestJira(route`/rest/api/3/search/jql`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({
        jql: `key != ${issue.key} AND (resolution IS NOT EMPTY OR statusCategory = Done) AND (${clauses.join(' OR ')}) ORDER BY updated DESC`,
        fields: ['summary', 'description', 'resolution', 'status', 'assignee', 'labels'],
        maxResults: 20,
      }),
    }));
    const origin = siteOrigin(issue.url);
    return (result.issues ?? []).flatMap((raw) => {
      const key = issueKey(raw.key);
      if (!key || key === issue.key) return [];
      const item = normalizeIssue(raw, origin, key);
      return [{
        id: `jira:${key}`, key, kind: 'Resolved Jira work', title: item.title,
        excerpt: clip(item.description), resolution: item.resolution ?? item.status,
        owner: item.owner, labels: item.labels, url: item.url,
      }];
    });
  }

  async function confluenceDecisions(issue, terms) {
    if (!terms.length) return [];
    const cql = `type = page AND label IN ("decision", "decisions", "adr") AND (${terms.map((term) => `text ~ "${term}"`).join(' OR ')}) ORDER BY lastmodified DESC`;
    const result = await json(await user.requestConfluence(
      route`/wiki/rest/api/search?cql=${cql}&limit=20`, { headers: accept },
    ));
    const origin = siteOrigin(issue.url, result._links?.base);
    return (result.results ?? []).flatMap((match) => {
      const pageId = match.content?.id;
      if (!/^\d+$/.test(pageId ?? '')) return [];
      return [{
        id: `confluence:${pageId}`, pageId, kind: 'Confluence decision',
        title: clip(match.content?.title ?? '', 160), excerpt: plainExcerpt(match.excerpt),
        owner: null, url: origin ? `${origin}/wiki/pages/viewpage.action?pageId=${pageId}` : null,
      }];
    });
  }

  async function attachEvidence(decisions) {
    const pages = decisions.filter((item) => item.pageId);
    const pageOwners = pages.length ? (async () => {
      const details = await Promise.allSettled(pages.map(async ({ pageId }) => json(
        await user.requestConfluence(route`/wiki/api/v2/pages/${pageId}`, { headers: accept }),
      )));
      const owners = new Map(details.flatMap(({ value }) =>
        value?.ownerId ? [[String(value.id), value.ownerId]] : []));
      const accountIds = [...new Set([...owners.values()].filter(Boolean))];
      if (!accountIds.length) return new Map();
      const profiles = await json(await user.requestConfluence(route`/wiki/api/v2/users-bulk`, {
        method: 'POST', headers: jsonHeaders, body: JSON.stringify({ accountIds }),
      }));
      const names = new Map((profiles.results ?? []).map((profile) => [
        profile.accountId, profile.displayName ?? profile.publicName,
      ]));
      return new Map([...owners].map(([id, accountId]) => [id, names.get(accountId)]));
    })().catch(() => new Map()) : Promise.resolve(new Map());

    return Promise.all(decisions.map(async (item) => {
      if (item.pageId) return { ...item, owner: (await pageOwners).get(String(item.pageId)) ?? null };
      try {
        const result = await json(await user.requestJira(
          route`/rest/api/3/issue/${item.key}/comment?maxResults=5&orderBy=-created`, { headers: accept },
        ));
        const evidence = (result.comments ?? []).map((comment) => ({
          id: comment.id, text: clip(adfText(comment.body)),
        })).find(({ text }) => text && !text.startsWith('Decision Context triage brief for '));
        return evidence ? {
          ...item, comment: evidence.text,
          commentUrl: item.url && /^\d+$/.test(evidence.id) ? `${item.url}?focusedCommentId=${evidence.id}` : item.url,
        } : item;
      } catch {
        return item;
      }
    }));
  }

  async function getBrief(value) {
    const issue = await readIssue(value);
    const terms = decisionTerms(issue);
    const [graph, confluence, jira] = await Promise.allSettled([
      loadGraphLinks(user, context.cloudId, issue.id),
      confluenceDecisions(issue, terms),
      jiraDecisions(issue, terms),
    ]);
    const graphLinks = graph.status === 'fulfilled' ? graph.value : null;
    const linked = new Map(issue.linkedWork.map((item) => [item.key, item]));
    const origin = siteOrigin(issue.url);
    for (const item of graphLinks ?? []) {
      if (item.key === issue.key) continue;
      linked.set(item.key, {
        ...linked.get(item.key), ...item, url: origin ? `${origin}/browse/${item.key}` : null,
      });
    }
    issue.linkedWork = [...linked.values()];
    const sources = {
      jira: jira.status === 'fulfilled',
      confluence: confluence.status === 'fulfilled',
      graph: graphLinks !== null,
    };
    const decisions = await attachEvidence(rankDecisions(issue, [
      ...(jira.value ?? []), ...(confluence.value ?? []),
    ]));
    return { issue, decisions, sources };
  }

  async function postBrief(key, confirmation) {
    if (!issueKey(key) || issueKey(key) !== issueKey(confirmation)) {
      throw new Error('The confirmed issue key must match the target issue key.');
    }
    const [brief, profile] = await Promise.all([
      getBrief(key),
      user.requestJira(route`/rest/api/3/myself`, { headers: accept }).then(json),
    ]);
    const poster = profile.displayName?.trim();
    if (!poster) throw new Error('Could not identify the Jira user posting the brief.');
    const { issue } = brief;
    const visibleWork = await Promise.allSettled(issue.linkedWork.slice(0, 10).map(async (item) => {
      const raw = await json(await user.requestJira(
        route`/rest/api/3/issue/${item.key}?fields=summary`, { headers: accept },
      ));
      if (issueKey(raw.key) !== item.key) return null;
      return { ...item, title: raw.fields?.summary };
    }));
    issue.linkedWork = visibleWork.flatMap(({ value }) => value ? [value] : []);
    const comment = await json(await user.requestJira(route`/rest/api/3/issue/${issue.key}/comment`, {
      method: 'POST', headers: jsonHeaders, body: JSON.stringify({ body: commentDocument(brief, poster) }),
    }));
    const url = issue.url && /^\d+$/.test(comment.id) ? `${issue.url}?focusedCommentId=${comment.id}` : issue.url;
    return { issueKey: issue.key, url, message: 'Posted the Decision Context triage brief.' };
  }

  return { readIssue, getBrief, postBrief };
}
