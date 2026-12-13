import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button, Heading, Link, SectionMessage, Spinner, Stack, Text,
} from '@forge/react';
import { invoke } from '@forge/bridge';

function SourceLink({ url, children }) {
  return url ? <Link href={url} openNewTab>{children}</Link> : <Text>{children}</Text>;
}

function Brief({ brief }) {
  const { issue, decisions, sources } = brief;
  const unavailable = [
    !sources.jira && 'Jira decision search',
    !sources.confluence && 'Confluence search',
  ].filter(Boolean);
  return (
    <Stack space="space.200">
      <Stack space="space.050">
        <Heading as="h3">{issue.key}: {issue.title}</Heading>
        <Text>{issue.status} · Assignee: {issue.owner ?? 'Unassigned'}</Text>
        {issue.description && <Text>{issue.description}</Text>}
      </Stack>
      {unavailable.length > 0 && (
        <SectionMessage title="Some sources unavailable" appearance="warning">
          <Text>{unavailable.join(', ')}. Showing what could be retrieved.</Text>
        </SectionMessage>
      )}
      <Heading as="h4">Related decisions</Heading>
      {decisions.length === 0 && <Text>No matching decisions found in the available search results.</Text>}
      {decisions.map((item) => (
        <Stack key={item.id} space="space.050">
          <SourceLink url={item.url}>{item.key ? `${item.key}: ` : ''}{item.title}</SourceLink>
          <Text>{item.kind}{item.resolution ? ` · ${item.resolution}` : ''} · {item.key ? 'Assignee' : 'Owner'}: {item.owner ?? 'Not available'}</Text>
          <Text>Why it matched: {item.reasons.join('; ')}</Text>
          {item.excerpt && <Text>{item.excerpt}</Text>}
          {item.comment && (
            <Stack space="space.050">
              <SourceLink url={item.commentUrl}>Recent Jira comment</SourceLink>
              <Text>{item.comment}</Text>
            </Stack>
          )}
        </Stack>
      ))}
      <Heading as="h4">Linked work</Heading>
      {!sources.graph && <Text>Teamwork Graph is unavailable. Only Jira issue links are shown.</Text>}
      {issue.linkedWork.length === 0 && <Text>No linked work found.</Text>}
      {issue.linkedWork.slice(0, 10).map((item) => (
        <Stack key={item.key} space="space.050">
          <SourceLink url={item.url}>{item.key}{item.title ? `: ${item.title}` : ''}</SourceLink>
          <Text>{item.relation ? `${item.relation} · ` : ''}{item.source}</Text>
        </Stack>
      ))}
    </Stack>
  );
}

function App() {
  const [state, setState] = useState({ loading: true });

  async function refresh() {
    setState({ loading: true });
    try {
      setState({ brief: await invoke('getBrief') });
    } catch {
      setState({ error: true });
    }
  }

  useEffect(() => { void refresh(); }, []);

  return (
    <Stack space="space.200">
      <Button onClick={refresh} isDisabled={state.loading}>Refresh</Button>
      {state.loading && <Spinner label="Loading decision brief" />}
      {state.error && (
        <SectionMessage title="Could not load the brief" appearance="error">
          <Text>Check that you can access this Jira issue, then try Refresh.</Text>
        </SectionMessage>
      )}
      {state.brief && <Brief brief={state.brief} />}
    </Stack>
  );
}

ForgeReconciler.render(<App />);
