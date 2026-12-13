import { issueKey } from './brief.js';

const operationName = 'decisionContext_linkedWork';
const hierarchyQuery = `
  query ${operationName}($id: ID!) {
    jiraWorkItemHierarchy(id: $id, first: 10) {
      edges {
        node {
          ... on JiraWorkItem {
            key
            title: summary
          }
        }
      }
    }
  }
`;

export async function loadGraphLinks(user, cloudId, issueId) {
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(cloudId ?? '')
      || !/^\d+$/.test(issueId ?? '')) return null;

  let response;
  let result;
  try {
    response = await user.requestTeamworkGraph(hierarchyQuery, {
      id: `ari:cloud:jira:${cloudId}:issue/${issueId}`,
    }, operationName);
    result = await response.json();
  } catch (error) {
    logGraphFailure(response, result, error);
    return null;
  }
  const edges = result?.data?.jiraWorkItemHierarchy?.edges;
  if (!response.ok || result?.errors?.length || !Array.isArray(edges)) {
    logGraphFailure(response, result);
    return null;
  }
  return edges.flatMap(({ node }) => {
    const key = issueKey(node?.key);
    return key ? [{ key, title: node.title, source: 'Teamwork Graph' }] : [];
  });
}

function logGraphFailure(response, result, error) {
  const traceId = response?.headers.get('atl-traceid');
  const requestId = response?.headers.get('x-request-id') ?? response?.headers.get('x-arequestid');
  console.error('Teamwork Graph request failed:', JSON.stringify({
    status: response?.status ?? null,
    traceId: traceId ?? null,
    requestId: requestId ?? null,
    errors: result?.errors ?? null,
    message: error?.message ?? result?.message ?? null,
  }));
}
