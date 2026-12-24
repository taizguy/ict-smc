import assert from 'node:assert/strict';
import { verifyAndFilterConcepts, verifyCitation } from './citationVerifier.ts';
import { CorpusStore } from './corpusStore.ts';
import type { AuditFinding, BrainConcept } from './types.ts';

const visitedRoute = '/learn/fair-value-gaps-fvg-and-consequent-encroachment/';
const unvisitedRoute = '/learn/order-blocks/';

const corpus = new CorpusStore();
corpus.recordVisit({
  route: visitedRoute,
  url: `http://localhost:3000${visitedRoute}`,
  rawText:
    'A Fair Value Gap (FVG) is a three-candle imbalance where candle 1 and candle 3 do not overlap. Consequent Encroachment (CE) marks the exact 50% midpoint of the gap.',
  headings: ['Fair Value Gaps (FVG) and Consequent Encroachment'],
  sections: [
    {
      heading: 'Definition',
      text: 'A Fair Value Gap (FVG) is a three-candle imbalance where candle 1 and candle 3 do not overlap.',
    },
  ],
});

const findings: AuditFinding[] = [];
const visitedSoFar = [visitedRoute];
const now = new Date().toISOString();

// 1. Verbatim quote from a visited page passes
const passResult = verifyCitation(
  {
    url: visitedRoute,
    heading: 'Definition',
    quote: 'A Fair Value Gap (FVG) is a three-candle imbalance where candle 1 and candle 3 do not overlap.',
    capturedAt: now,
  },
  corpus,
  visitedSoFar,
  findings,
);
assert.equal(passResult.valid, true, 'Expected verbatim quote from visited page to pass');
assert.equal(findings.length, 0, 'Expected zero audit findings for valid citation');

// 2. Quote from an unvisited page fails with unvisited_route
const unvisitedResult = verifyCitation(
  {
    url: unvisitedRoute,
    quote: 'An order block is the last down-close candle before displacement.',
    capturedAt: now,
  },
  corpus,
  visitedSoFar,
  findings,
);
assert.equal(unvisitedResult.valid, false, 'Expected unvisited route citation to fail');
assert.equal(unvisitedResult.reason, 'unvisited_route');
assert.equal(findings.at(-1)?.category, 'citation_leak');

// 3. Paraphrased / hallucinated quote fails with quote_not_found
const hallucinatedResult = verifyCitation(
  {
    url: visitedRoute,
    quote: 'An FVG always guarantees an immediate price reversal at the 50% level.',
    capturedAt: now,
  },
  corpus,
  visitedSoFar,
  findings,
);
assert.equal(hallucinatedResult.valid, false, 'Expected paraphrased/hallucinated quote to fail');
assert.equal(hallucinatedResult.reason, 'quote_not_found');
assert.equal(findings.at(-1)?.category, 'citation_leak');

// 4. Empty quote fails with empty_quote
const emptyResult = verifyCitation(
  {
    url: visitedRoute,
    quote: '   ',
    capturedAt: now,
  },
  corpus,
  visitedSoFar,
  findings,
);
assert.equal(emptyResult.valid, false);
assert.equal(emptyResult.reason, 'empty_quote');

// 5. verifyAndFilterConcepts keeps verified concepts and drops unverified ones
const concepts: BrainConcept[] = [
  {
    id: 'fvg-ce',
    term: 'Consequent Encroachment',
    summary: 'Midpoint of an FVG.',
    rules: [],
    prerequisites: [],
    citations: [
      {
        url: visitedRoute,
        quote: 'Consequent Encroachment (CE) marks the exact 50% midpoint of the gap.',
        capturedAt: now,
      },
      {
        url: visitedRoute,
        quote: 'Hallucinated second citation that does not exist on the page.',
        capturedAt: now,
      },
    ],
  },
  {
    id: 'unverified-concept',
    term: 'Order Block',
    summary: 'From unvisited route.',
    rules: [],
    prerequisites: [],
    citations: [
      {
        url: unvisitedRoute,
        quote: 'Last down-close candle before displacement.',
        capturedAt: now,
      },
    ],
  },
];

const { verifiedConcepts, rejectedCitations } = verifyAndFilterConcepts(
  concepts,
  corpus,
  visitedSoFar,
  findings,
);
assert.equal(verifiedConcepts.length, 1, 'Only concepts with valid citations should remain');
assert.equal(verifiedConcepts[0].id, 'fvg-ce');
assert.equal(verifiedConcepts[0].citations.length, 1, 'Only the valid citation should remain');
assert.equal(rejectedCitations, 2, 'Two invalid citations should be rejected');

console.log('verify-citation-verifier: all assertions passed.');
