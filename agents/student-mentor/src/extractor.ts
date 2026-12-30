import crypto from 'node:crypto';
import {
  GEMINI_MODEL,
  geminiFetchWithRetry,
} from './config.ts';
import type { Page } from 'playwright';
import { verifyAndFilterConcepts } from './citationVerifier.ts';
import { VISUAL_INVENTORY_SELECTOR } from './config.ts';
import { CorpusStore, computeSha256, normalizeCorpusText, normalizeRoutePath } from './corpusStore.ts';
import type {
  AgentMode,
  AuditFinding,
  BrainConcept,
  BrainShard,
  Locale,
  RenderedDomDefinition,
  RenderedDomSnapshot,
  RenderedDomVisual,
  VisualInventoryItem,
} from './types.ts';

function slugifyTerm(text: string): string {
  const ascii = text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return ascii || `concept-${computeSha256(text).slice(0, 8)}`;
}

export async function captureRenderedDomSnapshot(
  page: Page,
  params: {
    route: string;
    url: string;
    locale: Locale;
    kind: BrainShard['kind'];
    id: string;
  },
): Promise<RenderedDomSnapshot> {
  const route = normalizeRoutePath(params.route);
  const visualSelector =
    params.kind === 'chapter'
      ? VISUAL_INVENTORY_SELECTOR
      : 'main figure, main svg[role="img"], main canvas, main [data-scene-ready]';

  const extracted = await page.evaluate((sel: string) => {
    const root =
      (document.querySelector('main .rr-chapter-body') as HTMLElement | null) ??
      (document.querySelector('main') as HTMLElement | null) ??
      document.body;

    const h1 = root?.querySelector('h1') ?? document.querySelector('main h1') ?? document.querySelector('h1');
    const title =
      (h1?.textContent ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim() ||
      (document.title ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    const rawText = root?.innerText || '';

    const headings = Array.from(root?.querySelectorAll('h1, h2, h3') ?? [])
      .map((el) => (el.textContent ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim())
      .filter(Boolean);

    const sections: Array<{ heading: string; text: string }> = [];
    const sectionNodes = Array.from(root?.querySelectorAll('section') ?? []);
    for (const sec of sectionNodes) {
      if (sec.closest('nav, aside.rr-local-contents')) continue;
      const headingEl = sec.querySelector('h2, h3, h1');
      const heading =
        (headingEl?.textContent ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim() || title;
      const text = (sec as HTMLElement).innerText?.trim() || '';
      if (text) sections.push({ heading, text });
    }
    if (sections.length === 0 && rawText.trim()) {
      sections.push({ heading: title, text: rawText.trim() });
    }

    const definitions: RenderedDomDefinition[] = [];
    const seenQuotes = new Set<string>();
    const rawDefs: Array<{ term: string; summary: string; quote: string; el: Element }> = [];

    // 1. Definition lists (<dt>/<dd>)
    for (const dt of Array.from(root?.querySelectorAll('dt') ?? [])) {
      const dd = dt.nextElementSibling?.tagName === 'DD' ? dt.nextElementSibling : null;
      if (dd) {
        const term = (dt.textContent ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
        const summary = ((dd as HTMLElement).innerText || dd.textContent || '')
          .replace(/\u00a0/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        rawDefs.push({ term, summary, quote: `${term} ${summary}`, el: dt });
      }
    }

    // 2. Callout / takeaway boxes
    for (const box of Array.from(root?.querySelectorAll('.rr-takeaway, aside.rr-takeaway') ?? [])) {
      const heading =
        (box.querySelector('span, strong, h3')?.textContent ?? '')
          .replace(/\u00a0/g, ' ')
          .replace(/\s+/g, ' ')
          .trim() || 'Key takeaway';
      const pText = ((box.querySelector('p') as HTMLElement | null)?.innerText || box.textContent || '')
        .replace(/\u00a0/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (pText) rawDefs.push({ term: heading, summary: pText, quote: pText, el: box });
    }

    // 3. Bolded lead-in terms inside paragraphs and list items
    for (const item of Array.from(root?.querySelectorAll('p, li') ?? [])) {
      if (item.closest('nav, .rr-chapter-navigation, .mentorship-read-action, .ymyl-disclaimer')) continue;
      const strong = item.querySelector('strong, b');
      if (!strong) continue;
      const itemText = ((item as HTMLElement).innerText || item.textContent || '')
        .replace(/\u00a0/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      const term = (strong.textContent ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
      if (term.length >= 2 && term.length <= 80 && itemText.length > term.length + 12) {
        rawDefs.push({ term, summary: itemText, quote: itemText, el: item });
      }
    }

    for (const d of rawDefs) {
      const t = d.term.replace(/[:：]+$/, '').trim();
      const q = d.quote.trim();
      const s = d.summary.trim();
      if (!t || !q || q.length < 15 || seenQuotes.has(q)) continue;
      seenQuotes.add(q);
      const sec = d.el.closest('section');
      const hEl = sec?.querySelector('h2, h3, h1');
      const heading = hEl
        ? (hEl.textContent ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
        : title;
      definitions.push({ term: t, summary: s || q, quote: q, ...(heading ? { heading } : {}) });
    }

    // 4. Key Takeaways & rule lists
    const takeaways = Array.from(
      root?.querySelectorAll('#key-takeaways li, .fvg-takeaways li, .rr-takeaway > p') ?? [],
    )
      .map((el) => ((el as HTMLElement).innerText || el.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim())
      .filter((txt) => txt.length > 10);

    const rules = Array.from(root?.querySelectorAll('ul li, ol li') ?? [])
      .filter((el) => !el.closest('nav, .diagram-steps, .rr-chapter-navigation, .ymyl-disclaimer'))
      .map((el) => ((el as HTMLElement).innerText || el.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim())
      .filter((txt) => txt.length > 15 && txt.length <= 400);

    // 5. Visual & animation inventory (deduplicated against nested elements and decorative icons)
    const rawMatches = (Array.from(document.querySelectorAll(sel)) as HTMLElement[]).filter(
      (el) => el.getAttribute('aria-hidden') !== 'true' && !el.classList.contains('lucide'),
    );
    const topMatches = rawMatches.filter(
      (el) => !rawMatches.some((other) => other !== el && other.contains(el)),
    );

    const visuals: RenderedDomVisual[] = topMatches.map((el, idx) => {
      const tagName = el.tagName.toLowerCase();
      const id = el.id || undefined;
      const dataEntry = Array.from(el.attributes).find((a) =>
        /^data-.*(figure|diagram|scene)/i.test(a.name),
      );
      const dataAttr = dataEntry ? `${dataEntry.name}=${dataEntry.value}` : undefined;
      const role = el.getAttribute('role') || undefined;
      const ariaLabel = el.getAttribute('aria-label') || undefined;
      const captionEl = el.querySelector('figcaption, .chapter-diagram-heading strong, header h3, h3, h4');
      const caption =
        (captionEl?.textContent ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim() ||
        ariaLabel ||
        undefined;

      let selector = tagName;
      if (id) {
        selector = `#${CSS.escape(id)}`;
      } else if (dataEntry) {
        selector = `${tagName}[${dataEntry.name}="${dataEntry.value}"]`;
      } else if (el.classList.length > 0) {
        selector = `${tagName}.${Array.from(el.classList).slice(0, 2).map((c) => CSS.escape(c)).join('.')}`;
      } else {
        selector = `${tagName}:nth-of-type(${idx + 1})`;
      }

      const scope = el.closest('figure, .chapter-diagram, [data-scene-ready]') ?? el.parentElement ?? el;
      const controlTexts = Array.from(scope.querySelectorAll('button'))
        .map((b) =>
          `${(b.textContent ?? '').replace(/\s+/g, ' ').trim()} ${(b.getAttribute('aria-label') ?? '').replace(/\s+/g, ' ').trim()}`.toLowerCase(),
        )
        .join(' | ');
      const hasStepControls = /\b(play|pause|replay|reset|next|previous|step)\b/i.test(controlTexts);

      return {
        tagName,
        ...(id ? { id } : {}),
        ...(dataAttr ? { dataAttr } : {}),
        ...(role ? { role } : {}),
        ...(ariaLabel ? { ariaLabel } : {}),
        ...(caption ? { caption } : {}),
        selector,
        outerHtmlSample: (el.outerHTML || '').slice(0, 4000),
        hasStepControls,
        hasCanvas: tagName === 'canvas' || Boolean(el.querySelector('canvas')),
        hasSvg: tagName === 'svg' || Boolean(el.querySelector('svg')),
        hasImg: tagName === 'img' || Boolean(el.querySelector('img')),
      };
    });

    return { title, rawText, headings, sections, definitions, takeaways, rules, visuals };
  }, visualSelector);

  return {
    route,
    url: params.url,
    locale: params.locale,
    kind: params.kind,
    id: params.id,
    title: normalizeCorpusText(extracted.title),
    rawText: normalizeCorpusText(extracted.rawText),
    headings: extracted.headings.map(normalizeCorpusText).filter(Boolean),
    sections: extracted.sections.map((s) => ({
      heading: normalizeCorpusText(s.heading),
      text: normalizeCorpusText(s.text),
    })),
    definitions: extracted.definitions,
    takeaways: extracted.takeaways.map(normalizeCorpusText),
    rules: extracted.rules.map(normalizeCorpusText),
    visuals: extracted.visuals,
  };
}

export function buildVisualInventory(snapshot: RenderedDomSnapshot): VisualInventoryItem[] {
  const routeSlug = slugifyTerm(snapshot.route.replace(/^\/+|\/+$/g, ''));
  return snapshot.visuals.map((v, index) => {
    const rawId = v.id || v.dataAttr || `${routeSlug}-vis-${index + 1}`;
    const elementId = slugifyTerm(rawId);
    const type: VisualInventoryItem['type'] = v.hasCanvas
      ? 'canvas'
      : v.hasStepControls
        ? 'interactive'
        : v.hasSvg
          ? 'svg'
          : v.hasImg
            ? 'img'
            : 'interactive';

    return {
      elementId,
      route: snapshot.route,
      type,
      selector: v.selector,
      ...(v.caption ? { caption: v.caption } : {}),
      domHash: computeSha256(v.outerHtmlSample).slice(0, 16),
      hasStepControls: v.hasStepControls,
    };
  });
}

function buildDeterministicConcepts(snapshot: RenderedDomSnapshot, capturedAt: string): BrainConcept[] {
  const concepts: BrainConcept[] = [];
  const seenTerms = new Set<string>();

  for (const def of snapshot.definitions) {
    const termKey = def.term.toLowerCase();
    if (seenTerms.has(termKey)) continue;
    seenTerms.add(termKey);

    const relatedRules = snapshot.rules
      .filter((r) => r.toLowerCase().includes(termKey) || r === def.quote)
      .slice(0, 5);

    concepts.push({
      id: slugifyTerm(`${snapshot.id}-${def.term}`),
      term: def.term,
      summary: def.summary,
      rules: relatedRules,
      prerequisites: [],
      citations: [
        {
          url: snapshot.route,
          ...(def.heading ? { heading: def.heading } : {}),
          quote: def.quote,
          capturedAt,
        },
      ],
    });
  }

  for (let i = 0; i < snapshot.takeaways.length; i++) {
    const tk = snapshot.takeaways[i];
    const term = `Key Takeaway ${i + 1}`;
    if (seenTerms.has(term.toLowerCase())) continue;
    seenTerms.add(term.toLowerCase());
    concepts.push({
      id: slugifyTerm(`${snapshot.id}-takeaway-${i + 1}`),
      term,
      summary: tk,
      rules: [tk],
      prerequisites: [],
      citations: [
        {
          url: snapshot.route,
          heading: 'Key Takeaways',
          quote: tk,
          capturedAt,
        },
      ],
    });
  }

  if (concepts.length === 0 && snapshot.sections.length > 0) {
    const first = snapshot.sections[0];
    const snippet = first.text.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ').trim() || first.text.slice(0, 280);
    if (snippet) {
      concepts.push({
        id: slugifyTerm(`${snapshot.id}-${first.heading}`),
        term: snapshot.title || first.heading,
        summary: snippet,
        rules: snapshot.rules.slice(0, 5),
        prerequisites: [],
        citations: [
          {
            url: snapshot.route,
            heading: first.heading,
            quote: snippet,
            capturedAt,
          },
        ],
      });
    }
  }

  return concepts;
}

interface GeminiConceptPayload {
  concepts?: Array<{
    id?: string;
    term?: string;
    summary?: string;
    rules?: string[];
    prerequisites?: string[];
    citations?: Array<{
      url?: string;
      heading?: string;
      quote?: string;
    }>;
  }>;
}

async function buildGeminiConcepts(
  snapshot: RenderedDomSnapshot,
  capturedAt: string,
  apiKey: string,
  model: string,
): Promise<BrainConcept[]> {
  const prompt = [
    'You are a closed-book student studying ONLY the single webpage provided below.',
    'Do NOT use outside knowledge or invent facts.',
    `CRITICAL CITATION RULE 1: Every citation "url" MUST be exactly "${snapshot.route}" — NEVER use shorthand chapter labels like "Ch. 3" or any other route.`,
    'CRITICAL CITATION RULE 2: Every citation "quote" MUST be an exact verbatim substring copied character-for-character from the page text below.',
    `Route URL: ${snapshot.route}`,
    `Page Title: ${snapshot.title}`,
    `Headings: ${snapshot.headings.join(' | ')}`,
    '--- PAGE TEXT START ---',
    snapshot.rawText.slice(0, 28000),
    '--- PAGE TEXT END ---',
  ].join('\n\n');

  const response = await geminiFetchWithRetry(
    {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            concepts: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  id: { type: 'STRING' },
                  term: { type: 'STRING' },
                  summary: { type: 'STRING' },
                  rules: { type: 'ARRAY', items: { type: 'STRING' } },
                  prerequisites: { type: 'ARRAY', items: { type: 'STRING' } },
                  citations: {
                    type: 'ARRAY',
                    items: {
                      type: 'OBJECT',
                      properties: {
                        url: { type: 'STRING' },
                        heading: { type: 'STRING' },
                        quote: { type: 'STRING' },
                      },
                      required: ['url', 'quote'],
                    },
                  },
                },
                required: ['term', 'summary', 'citations'],
              },
            },
          },
          required: ['concepts'],
        },
      },
    },
    { apiKey, model },
  );

  if (!response.ok) {
    throw new Error(`Gemini API request failed with HTTP ${response.status}`);
  }

  const json = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawContent = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawContent) return [];

  const normalizedPageText = normalizeCorpusText(snapshot.rawText);
  const parsed = JSON.parse(rawContent) as GeminiConceptPayload;
  return (parsed.concepts ?? [])
    .filter((c) => Boolean(c.term && c.summary))
    .map((c) => ({
      id: slugifyTerm(c.id || `${snapshot.id}-${c.term}`),
      term: c.term!.trim(),
      summary: c.summary!.trim(),
      rules: Array.isArray(c.rules) ? c.rules.map((r) => String(r).trim()).filter(Boolean) : [],
      prerequisites: Array.isArray(c.prerequisites)
        ? c.prerequisites.map((p) => String(p).trim()).filter(Boolean)
        : [],
      citations: (c.citations ?? [])
        .map((cit) => {
          const quote = cit.quote?.trim() || '';
          const normQuote = normalizeCorpusText(quote);
          if (!normQuote || !normalizedPageText.includes(normQuote)) {
            return null;
          }
          return {
            url: snapshot.route,
            ...(cit.heading ? { heading: cit.heading.trim() } : {}),
            quote,
            capturedAt,
          };
        })
        .filter((cit): cit is NonNullable<typeof cit> => cit !== null),
    }));
}

export async function extractBrainShard(params: {
  snapshot: RenderedDomSnapshot;
  corpus: CorpusStore;
  mode: AgentMode;
  findings: AuditFinding[];
  visitedRoutesUpToNow?: Iterable<string>;
  geminiApiKey?: string;
  geminiModel?: string;
}): Promise<BrainShard> {
  const { snapshot, corpus, mode, findings } = params;
  const entry = corpus.recordVisit({
    route: snapshot.route,
    url: snapshot.url,
    rawText: snapshot.rawText,
    headings: snapshot.headings,
    sections: snapshot.sections,
  });

  const visitedSet = new Set<string>(
    params.visitedRoutesUpToNow
      ? Array.from(params.visitedRoutesUpToNow, (r) => normalizeRoutePath(r))
      : corpus.getVisitedRoutes(),
  );
  visitedSet.add(entry.route);

  const capturedAt = entry.visitedAt;
  let candidateConcepts: BrainConcept[];

  if (mode === 'gemini') {
    const apiKey = params.geminiApiKey ?? process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is required when running in --mode=gemini.');
    }
    try {
      candidateConcepts = await buildGeminiConcepts(
        snapshot,
        capturedAt,
        apiKey,
        params.geminiModel ?? GEMINI_MODEL,
      );
    } catch (err) {
      findings.push({
        id: crypto.randomUUID(),
        severity: 'high',
        category: 'curriculum_gap',
        route: entry.route,
        message: `Gemini extraction failed on ${entry.route}: ${(err as Error).message}`,
        timestamp: new Date().toISOString(),
      });
      candidateConcepts = [];
    }
  } else {
    candidateConcepts = buildDeterministicConcepts(snapshot, capturedAt);
  }

  const { verifiedConcepts } = verifyAndFilterConcepts(
    candidateConcepts,
    corpus,
    visitedSet,
    findings,
  );

  const visuals = buildVisualInventory(snapshot);

  return {
    schemaVersion: 1,
    id: snapshot.id,
    kind: snapshot.kind,
    locale: snapshot.locale,
    route: entry.route,
    title: snapshot.title,
    contentHash: entry.contentHash,
    learnedAt: entry.visitedAt,
    rawTextLength: entry.normalizedText.length,
    headings: entry.headings,
    concepts: verifiedConcepts,
    visuals,
  };
}
