import { issueKey } from './brief.js';

const operationName = 'decisionContext_linkedWork';
const hierarchyQuery = `
  query ${operationName}($id: ID!) {
    jiraWorkItemHierarchy(id: $id, kinds: [PARENT, CHILD, BLOCKS, BLOCKED_BY, LINKED], first: 10) {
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

  const response = await user.requestTeamworkGraph(hierarchyQuery, {
    id: `ari:cloud:jira:${cloudId}:issue/${issueId}`,
  }, operationName);
  if (!response.ok) return null;
  const { data, errors } = await response.json();
  if (errors?.length || !Array.isArray(data?.jiraWorkItemHierarchy?.edges)) return null;
  return data.jiraWorkItemHierarchy.edges.flatMap(({ node }) => {
    const key = issueKey(node?.key);
    return key ? [{ key, title: node.title, source: 'Teamwork Graph' }] : [];
  });
}
