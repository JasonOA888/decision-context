import { asUser, route } from '@forge/api';
import { makeResolver } from '@forge/resolver';
import { createService } from './service.js';

const service = (context) => createService(asUser(), route, context);

export const handler = makeResolver({
  getBrief: ({ context }) => service(context).getBrief(context.extension?.issue?.key),
});

function actionContext(payload, context) {
  return {
    cloudId: context?.cloudId ?? payload.context?.cloudId,
    siteUrl: context?.siteUrl ?? payload.context?.siteUrl,
  };
}

export async function getIssueContext(payload, context) {
  return service(actionContext(payload, context)).readIssue(payload.issueKey ?? payload.context?.jira?.issueKey);
}

export async function searchRelatedDecisions(payload, context) {
  return service(actionContext(payload, context)).getBrief(payload.issueKey ?? payload.context?.jira?.issueKey);
}

export async function postBriefAsComment(payload, context) {
  return service(actionContext(payload, context)).postBrief(payload.issueKey, payload.confirmedIssueKey);
}
