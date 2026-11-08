// Index pruning (recovery plan, revised 8 Nov 2026 from Search Console data — see index-plan.json for the
// rules and their source). Pruned pages stay live and crawlable — "noindex, follow" with their canonical kept —
// and seo-optimize leaves them out of sitemap.xml and llms.txt. Indexable pages get "index, follow" back.
//   /qa/      — only Q&A pages with proven demand stay indexed (the hub only lists them, so it stays out too)
//   prune     — older guides/comparisons/terms/scenarios Google ignored even while the site was healthy
const PLAN = require('./index-plan.json');

const QA_KEEP = new Set(PLAN.qaReindex);
const PRUNE = new Set(PLAN.prune);

const NOINDEX = '<meta name="robots" content="noindex, follow">';
const INDEX = '<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">';
const isPruned = url => PRUNE.has(url) || (url.startsWith('/qa/') && !QA_KEEP.has(url));

function setRobots(h, tag) {
  if (/<meta name="robots"[^>]*>/.test(h)) return h.replace(/<meta name="robots"[^>]*>/, tag);
  return h.replace(/(<meta charset="[^"]*">)/i, `$1\n  ${tag}`);
}
const applyNoindex = h => setRobots(h, NOINDEX);
// a page leaving the prune list (e.g. a Q&A with proven demand) must lose its noindex again
const applyIndex = h => (/<meta name="robots" content="noindex/.test(h) ? setRobots(h, INDEX) : h);

module.exports = { isPruned, applyNoindex, applyIndex };
