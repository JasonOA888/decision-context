const stopWords = new Set('about allow also another could decision does enable first from have instead into issue make more need only should some than that their them then there these they this those update using want what when where which will with work would'.split(' '));

export function issueKey(value) {
  const key = typeof value === 'string' ? value.trim().toUpperCase() : '';
  return /^[A-Z][A-Z0-9_]{1,63}-[1-9][0-9]{0,17}$/.test(key) ? key : null;
}

export function words(text = '') {
  return [...new Set((text.toLowerCase().match(/[a-z][a-z0-9]{2,30}/g) ?? [])
    .filter((word) => !stopWords.has(word)))];
}

export function clip(text = '', max = 240) {
  const oneLine = text.replace(/\s+/g, ' ').trim();
  return oneLine.length > max ? oneLine.slice(0, max - 1).trimEnd() + '…' : oneLine;
}

export function adfText(node) {
  if (!node || typeof node !== 'object') return '';
  if (node.type === 'text') return node.text ?? '';
  const inline = node.type === 'paragraph' || node.type === 'heading';
  return (node.content ?? []).map(adfText).join(inline ? '' : ' ');
}

export function plainExcerpt(text = '') {
  return clip(text.replace(/<[^>]*>|@@@hl@@@|@@@endhl@@@/g, ' ')
    .replace(/&(amp|quot|lt|gt|#39|nbsp);/g, (_, entity) => ({
      amp: '&', quot: '"', lt: '<', gt: '>', '#39': "'", nbsp: ' ',
    })[entity]));
}

export function rankDecisions(issue, candidates, limit = 3) {
  const labels = new Set(issue.labels);
  const terms = words(`${issue.title} ${issue.description}`);
  const linked = new Set(issue.linkedWork.map((item) => item.key));
  const ranked = candidates.flatMap((candidate) => {
    const direct = linked.has(candidate.key);
    const sameLabels = (candidate.labels ?? []).filter((label) => labels.has(label));
    const titleWords = new Set(words(candidate.title));
    const bodyWords = new Set(words(candidate.excerpt));
    const matches = terms.filter((term) => titleWords.has(term) || bodyWords.has(term));
    if (!direct && !sameLabels.length && !matches.length) return [];
    const score = 12 * Number(direct) + 4 * sameLabels.length
      + matches.reduce((total, term) => total + (titleWords.has(term) ? 3 : 1), 0)
      + Number(candidate.kind === 'Confluence decision');
    const reasons = [
      direct && 'linked to this issue',
      sameLabels.length && `shared label: ${sameLabels.slice(0, 2).join(', ')}`,
      matches.length && `matching terms: ${matches.slice(0, 4).join(', ')}`,
    ].filter(Boolean);
    return [{ candidate: { ...candidate, reasons }, score }];
  });

  ranked.sort((a, b) => b.score - a.score
    || a.candidate.id.localeCompare(b.candidate.id));
  const seen = new Set();
  return ranked.flatMap(({ candidate }) => {
    if (seen.has(candidate.id)) return [];
    seen.add(candidate.id);
    return [candidate];
  }).slice(0, limit);
}

export function commentDocument(issue) {
  const paragraph = (text) => ({ type: 'paragraph', content: [{ type: 'text', text }] });
  return {
    type: 'doc',
    version: 1,
    content: [
      paragraph(`Decision Context triage brief for ${issue.key}. Status: ${issue.status}.`),
      paragraph('Before triaging, open the Decision Context panel on this issue. It checks what you can access and shows relevant decisions, owners, and linked work.'),
    ],
  };
}
