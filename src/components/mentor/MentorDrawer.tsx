import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Anchor,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Crosshair,
  ExternalLink,
  Eye,
  Lock,
  MessageSquare,
  Search,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import './mentor.css';
import {
  getVisualExplanationsForRoute,
  searchMentorBrain,
  splitVisualCaption,
  type MentorSearchResult,
  type VisualInventoryItem,
} from '../../utils/mentor/mentorBrainClient';
import {
  clearMentorSession,
  getMentorPageContext,
  loadMentorSession,
  saveMentorSession,
  subscribeMentorPageContext,
  type MentorChatCitation,
  type MentorChatTurn,
  type MentorPageContext,
} from '../../utils/mentor/mentorContext';
import { useViewportContext } from '../../utils/mentor/useViewportContext';
import {
  runOfflineBrain,
  type RelatedConceptPill,
} from '../../utils/mentor/offlineBrainEngine';
import {
  isChromeBuiltInAiAvailable,
  MENTOR_ENGINE_BADGES,
  prependActiveScreenChunks,
  tryChromeBuiltInAiReply,
  type MentorEngineTier,
} from '../../utils/mentor/chromeBuiltInAi';

export type MentorTab = 'visuals' | 'lookup' | 'chat';

interface MentorDrawerProps {
  onClose: () => void;
  initialTab?: MentorTab;
  initialElementId?: string;
  initialQuery?: string;
  foxParked?: boolean;
  onTogglePark?: () => void;
  onThinkingChange?: (thinking: boolean) => void;
}

const PERCHED_DIMS = {
  perched: { width: 250, height: 256 },
  thinking: { width: 155, height: 256 },
  locked: { width: 177, height: 256 },
} as const;

const UR_COPY: Record<string, string> = {
  'LearnSMC Study Mentor': 'LearnSMC اسٹڈی مینٹر',
  'Visuals': 'تصاویر',
  'Lookup': 'تلاش',
  'Ask Mentor': 'سوال پوچھیں',
  'Close': 'بند کریں',
  'Loading visual explanations…': 'تصویری وضاحت لوڈ ہو رہی ہے…',
  'No inventoried diagrams or animations on this page yet. Try Lookup or Ask Mentor.': 'اس صفحے پر ابھی کوئی درج شدہ ڈایاگرام یا اینیمیشن موجود نہیں۔ تلاش یا سوال پوچھیں استعمال کریں۔',
  'Summary': 'خلاصہ',
  'Key Elements': 'اہم عناصر',
  'Common Mistakes': 'عام غلطیاں',
  'Highlight on page': 'صفحے پر نمایاں کریں',
  'Search concepts, rules, or chapters…': 'تصورات، اصول یا ابواب تلاش کریں…',
  'Search': 'تلاش',
  'Type a concept (for example: FVG, liquidity sweep, or breaker block) to search LearnSMC offline.': 'LearnSMC میں آف لائن تلاش کے لیے کوئی تصور لکھیں (مثلاً FVG، لیکویڈیٹی سویپ، یا بریکر بلاک)۔',
  'No matching curriculum notes found for that query.': 'اس تلاش کے لیے نصاب کے مطابق کوئی نوٹ نہیں ملا۔',
  'Exam in progress — submit your exam first to unlock question-by-question chapter review.': 'امتحان جاری ہے — باب وار جائزہ کھولنے کے لیے پہلے اپنا امتحان جمع کرائیں۔',
  'Chart Lab Socratic Mode — rules and hints only': 'چارٹ لیب سقراطی موڈ — صرف اصول اور اشارے',
  'Blind Mode active — date and symbol hidden': 'بلائنڈ موڈ فعال — تاریخ اور سمبل پوشیدہ',
  'Ask about this chapter, rule, or diagram…': 'اس باب، اصول یا ڈایاگرام کے بارے میں پوچھیں…',
  'Send': 'بھیجیں',
  'Clear': 'صاف کریں',
  'Thinking…': 'جواب تیار ہو رہا ہے…',
  'Educational study reference only — not financial advice or live trade signals.': 'صرف تعلیمی مطالعے کے لیے — یہ مالی مشورہ یا لائیو ٹریڈ سگنل نہیں ہے۔',
  'Interactive': 'انٹرایکٹو',
  'Diagram': 'ڈایاگرام',
  'Open page': 'صفحہ کھولیں',
  'Ask a question grounded in LearnSMC chapters, diagrams, and rulebooks.': 'LearnSMC کے ابواب، ڈایاگرامز اور اصولوں کی روشنی میں سوال پوچھیں۔',
  'Explain': 'وضاحت',
  'Explain Visual': 'تصویر کی وضاحت',
  'Invalidation': 'غلط ثابت ہونے کا اصول',
  'Quiz Me': 'کوئز لیں',
  'Reveal Answer': 'جواب دیکھیں',
  'Park': 'پارک',
  'Roam': 'گھومیں',
  'Study': 'مطالعہ',
  'Visual': 'تصویر',
  'Socratic': 'سقراطی',
  'Blind': 'بلائنڈ',
  'Exam Locked': 'امتحان مقفل',
  'Exam Lock': 'امتحان لاک',
  'Static Brain · 222 Shards': 'آف لائن برین · 222 شارڈز',
  'On-Device AI': 'آن ڈیوائس AI',
  'Live Flash': 'لائیو فلیش',
  'Seeing': 'زیرِ مشاہدہ',
  'Reading': 'مطالعہ',
};

function formatLocalizedHref(route: string, locale: 'en' | 'ur'): string {
  const clean = route.startsWith('/') ? route : `/${route}`;
  if (locale === 'ur' && !clean.startsWith('/ur/')) {
    return `/ur${clean}`;
  }
  return clean;
}

function hasLatinLetters(text: string): boolean {
  return /[A-Za-z]/.test(text);
}

function hasUrduLetters(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

/** Safely render <bdi dir="ltr">...</bdi> segments inside text without dangerouslySetInnerHTML. */
function renderBdiText(text: string): React.ReactNode {
  const parts = text.split(/(<bdi dir="ltr">.*?<\/bdi>)/g);
  if (parts.length === 1) return text;
  return parts.map((part, idx) => {
    const match = part.match(/^<bdi dir="ltr">(.*)<\/bdi>$/);
    if (match) {
      return (
        <bdi key={idx} dir="ltr">
          {match[1]}
        </bdi>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const MentorDrawer: React.FC<MentorDrawerProps> = ({
  onClose,
  initialTab = 'visuals',
  initialElementId,
  initialQuery = '',
  foxParked = false,
  onTogglePark,
  onThinkingChange,
}) => {
  const [ctx, setCtx] = useState<MentorPageContext>(() => getMentorPageContext());
  const [localeOverride, setLocaleOverride] = useState<'en' | 'ur' | null>(null);
  const effectiveLocale = localeOverride ?? ctx.locale;
  const effectiveCtx: MentorPageContext =
    effectiveLocale === ctx.locale ? ctx : { ...ctx, locale: effectiveLocale };

  const [activeTab, setActiveTab] = useState<MentorTab>(initialTab);
  const [visuals, setVisuals] = useState<VisualInventoryItem[]>([]);
  const [visualsLoading, setVisualsLoading] = useState<boolean>(true);
  const [expandedVisualId, setExpandedVisualId] = useState<string | null>(initialElementId || null);

  const [lookupQuery, setLookupQuery] = useState<string>(initialQuery);
  const [lookupResults, setLookupResults] = useState<MentorSearchResult[]>([]);
  const [lookupLoading, setLookupLoading] = useState<boolean>(false);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const [turns, setTurns] = useState<MentorChatTurn[]>(() => loadMentorSession());
  const [chatInput, setChatInput] = useState<string>('');
  const [chatLoading, setChatLoading] = useState<boolean>(false);
  const [activeTier, setActiveTier] = useState<MentorEngineTier>('static_brain');
  const [revealedQuizIds, setRevealedQuizIds] = useState<Record<string, boolean>>({});

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const viewportCtx = useViewportContext(true, ctx.examLocked);

  const label = useCallback(
    (en: string) => (effectiveLocale === 'ur' ? UR_COPY[en] || en : en),
    [effectiveLocale],
  );

  const isLatinFallbackText = useCallback(
    (text: string) => effectiveLocale === 'ur' && hasLatinLetters(text) && !hasUrduLetters(text),
    [effectiveLocale],
  );

  useEffect(() => {
    setCtx(getMentorPageContext());
    return subscribeMentorPageContext((next) => {
      setCtx(next);
    });
  }, []);

  useEffect(() => {
    onThinkingChange?.(chatLoading);
  }, [chatLoading, onThinkingChange]);

  useEffect(() => {
    if (ctx.examLocked || effectiveLocale !== 'en') return;
    let active = true;
    isChromeBuiltInAiAvailable()
      .then((ok) => {
        if (active && ok) {
          setActiveTier((prev) => (prev === 'live' ? prev : 'on_device'));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [ctx.examLocked, effectiveLocale]);

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialElementId) {
      setExpandedVisualId(initialElementId);
      setActiveTab('visuals');
    }
  }, [initialElementId]);

  useEffect(() => {
    let active = true;
    setVisualsLoading(true);
    getVisualExplanationsForRoute(ctx.route)
      .then((items) => {
        if (!active) return;
        setVisuals(items);
        if (initialElementId) {
          setExpandedVisualId(initialElementId);
        } else if (items.length > 0 && !expandedVisualId) {
          setExpandedVisualId(items[0].elementId);
        }
      })
      .finally(() => {
        if (active) setVisualsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ctx.route, initialElementId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        const activeEl = document.activeElement;
        if (
          activeEl instanceof HTMLElement &&
          (activeEl.tagName === 'INPUT' ||
            activeEl.tagName === 'TEXTAREA' ||
            activeEl.tagName === 'SELECT' ||
            activeEl.isContentEditable)
        ) {
          return;
        }
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (activeTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [turns, activeTab, chatLoading]);

  const handleHighlightOnPage = (selector: string) => {
    if (typeof document === 'undefined') return;
    const target = document.querySelector(selector);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.classList.remove('mentor-figure-highlight');
    void (target as HTMLElement).offsetWidth;
    target.classList.add('mentor-figure-highlight');
    window.setTimeout(() => {
      target.classList.remove('mentor-figure-highlight');
    }, 2400);
  };

  const handleLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = lookupQuery.trim();
    if (!q) return;
    setLookupLoading(true);
    setHasSearched(true);
    try {
      const results = await searchMentorBrain(q, ctx.route, 6);
      setLookupResults(results);
    } finally {
      setLookupLoading(false);
    }
  };

  const submitQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || chatLoading || ctx.examLocked) return;

    // Quick slash-command handling
    if (trimmed === '/ur') {
      setLocaleOverride((prev) => ((prev ?? ctx.locale) === 'ur' ? 'en' : 'ur'));
      setChatInput('');
      return;
    }
    if (trimmed === '/cite') {
      setChatInput('');
      setActiveTab('lookup');
      return;
    }
    let question = trimmed;
    if (trimmed.startsWith('/visual')) {
      const rest = trimmed.slice(7).trim();
      question =
        rest ||
        (viewportCtx.activeVisual
          ? `Explain this diagram: ${viewportCtx.activeVisual.title}`
          : 'Explain the active diagram or section on this page.');
    } else if (trimmed.startsWith('/quiz')) {
      const rest = trimmed.slice(5).trim();
      question = rest ? `Quiz me on ${rest}` : `Quiz me on ${ctx.pageTitle}`;
    }

    const userTurn: MentorChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: question,
      createdAt: Date.now(),
    };
    const nextWithUser = [...turns, userTurn].slice(-20);
    setTurns(nextWithUser);
    saveMentorSession(nextWithUser);
    setChatInput('');
    setChatLoading(true);

    try {
      const [offlineReply, rawSnippets] = await Promise.all([
        runOfflineBrain({
          question,
          pageContext: effectiveCtx,
          viewportContext: viewportCtx,
        }),
        searchMentorBrain(question, ctx.route, 4),
      ]);

      let assistantText = '';
      let mode: 'static' | 'live' = 'static';
      let tier: MentorEngineTier = 'static_brain';
      let citations: MentorChatCitation[] =
        offlineReply.citations.length > 0
          ? offlineReply.citations
          : rawSnippets.slice(0, 3).map((s) => s.citation);
      const relatedConcepts: RelatedConceptPill[] = offlineReply.relatedConcepts;

      const baseSnippets = rawSnippets.map((s) => ({
        title: s.title,
        route: s.route,
        snippet: s.snippet,
        quote: s.citation.quote,
        heading: s.citation.heading,
      }));
      const workerSnippets = prependActiveScreenChunks(
        baseSnippets,
        viewportCtx,
        effectiveCtx,
        5800,
      );

      // Tier 3: Live Flash (/api/mentor)
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 12000);
      try {
        const res = await fetch('/api/mentor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            question,
            context: effectiveCtx,
            snippets: workerSnippets,
            history: nextWithUser.slice(-6).map((t) => ({ role: t.role, text: t.text })),
          }),
        });
        window.clearTimeout(timer);

        if (res.ok) {
          const data = (await res.json()) as {
            answer?: string;
            fallback?: boolean;
            citations?: MentorChatCitation[];
          };
          if (!data.fallback && typeof data.answer === 'string' && data.answer.trim()) {
            assistantText = data.answer.trim();
            mode = 'live';
            tier = 'live';
            if (Array.isArray(data.citations) && data.citations.length > 0) {
              citations = data.citations;
            }
          }
        }
      } catch {
        window.clearTimeout(timer);
      }

      // Tier 2: Chrome Built-in Gemini Nano (when EN + unlocked + available)
      if (!assistantText && !ctx.examLocked && effectiveLocale === 'en') {
        const nano = await tryChromeBuiltInAiReply({
          question,
          pageContext: effectiveCtx,
          viewportContext: viewportCtx,
          snippets: baseSnippets,
          relatedConcepts,
        });
        if (nano?.answer) {
          assistantText = nano.answer;
          tier = 'on_device';
        }
      }

      // Tier 1: Static Brain · 222 Shards
      if (!assistantText) {
        assistantText = offlineReply.text;
        tier = 'static_brain';
        mode = 'static';
      }

      setActiveTier(tier);

      const assistantTurn: MentorChatTurn = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: assistantText,
        createdAt: Date.now(),
        mode,
        engineBadge: MENTOR_ENGINE_BADGES[tier],
        intent: offlineReply.intent,
        citations,
        ...(relatedConcepts.length > 0 ? { relatedConcepts } : {}),
        ...(offlineReply.quiz ? { quiz: offlineReply.quiz } : {}),
      };
      const finalTurns = [...nextWithUser, assistantTurn].slice(-20);
      setTurns(finalTurns);
      saveMentorSession(finalTurns);
    } finally {
      setChatLoading(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitQuestion(chatInput);
  };

  const handleQuickAction = (prompt: string) => {
    if (ctx.examLocked || chatLoading) return;
    setActiveTab('chat');
    void submitQuestion(prompt);
  };

  const handleClearChat = () => {
    clearMentorSession();
    setTurns([]);
  };

  const perchedState: 'locked' | 'thinking' | 'perched' = ctx.examLocked
    ? 'locked'
    : chatLoading
      ? 'thinking'
      : 'perched';
  const perchedDims = PERCHED_DIMS[perchedState];

  const modePill = ctx.examLocked
    ? { text: 'Exam Locked', cls: 'is-amber' }
    : ctx.blindModeActive
      ? { text: 'Blind', cls: 'is-amber' }
      : ctx.socraticOnly
        ? { text: 'Socratic', cls: 'is-emerald' }
        : activeTab === 'visuals'
          ? { text: 'Visual', cls: '' }
          : { text: 'Study', cls: '' };

  const enginePillCls =
    activeTier === 'live'
      ? 'is-live'
      : activeTier === 'on_device'
        ? 'is-ondevice'
        : '';

  const seeingLabel = viewportCtx.activeVisual
    ? {
        prefix: 'Seeing',
        title: viewportCtx.activeVisual.stepLabel
          ? `${viewportCtx.activeVisual.title} (${viewportCtx.activeVisual.stepLabel})`
          : viewportCtx.activeVisual.title,
        prompt: `Explain this diagram: ${viewportCtx.activeVisual.title}`,
      }
    : viewportCtx.activeHeading
      ? {
          prefix: 'Reading',
          title: viewportCtx.activeHeading,
          prompt: `Summarize the key rule in "${viewportCtx.activeHeading}"`,
        }
      : null;

  return createPortal(
    <div
      className="mentor-drawer-root"
      dir={effectiveLocale === 'ur' ? 'rtl' : 'ltr'}
      data-lenis-prevent="true"
    >
      <div
        className="mentor-backdrop"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <aside
          className="mentor-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={label('LearnSMC Study Mentor')}
        >
          <div className="mentor-perched-fox" data-fox-state={perchedState} aria-hidden="true">
            <img
              src={`/mentor-fox/${perchedState}.webp`}
              width={perchedDims.width}
              height={perchedDims.height}
              decoding="async"
              alt=""
            />
          </div>

          <div className="mentor-deck-shell">
            <header className="mentor-header">
              <div className="mentor-header-top">
                <div className="mentor-title-wrap">
                  <p className="mentor-eyebrow">LearnSMC Cyber-Deck</p>
                  <h2 className="mentor-title">{label('LearnSMC Study Mentor')}</h2>
                  <p className="mentor-subtitle">{ctx.pageTitle}</p>
                </div>
                <div className="mentor-header-actions">
                  {onTogglePark && (
                    <button
                      type="button"
                      className="mentor-park-btn"
                      aria-pressed={foxParked}
                      onClick={onTogglePark}
                      title={foxParked ? 'Let Cyber-Fox roam' : 'Park Cyber-Fox in corner'}
                    >
                      <Anchor size={12} />
                      <span>{label(foxParked ? 'Roam' : 'Park')}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="mentor-close-btn"
                    onClick={onClose}
                    aria-label={label('Close')}
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>

              <div className="mentor-pills-row">
                <span className={`mentor-mode-pill ${modePill.cls}`}>{label(modePill.text)}</span>
                <span className={`mentor-engine-pill ${enginePillCls}`}>
                  {label(MENTOR_ENGINE_BADGES[activeTier])}
                </span>
              </div>
            </header>

            {!ctx.examLocked && seeingLabel && (
              <div className="mentor-seeing-bar" data-viewport-context="active">
                <Eye size={13} style={{ flexShrink: 0 }} />
                <span className="mentor-seeing-label">
                  {label(seeingLabel.prefix)}:{' '}
                  <strong>
                    {isLatinFallbackText(seeingLabel.title) ? (
                      <bdi dir="ltr">{seeingLabel.title}</bdi>
                    ) : (
                      seeingLabel.title
                    )}
                  </strong>
                </span>
                <button
                  type="button"
                  className="mentor-seeing-btn"
                  onClick={() => handleQuickAction(seeingLabel.prompt)}
                  disabled={chatLoading}
                >
                  {label('Explain')}
                </button>
              </div>
            )}

            <nav className="mentor-tabs" role="tablist" aria-label={label('LearnSMC Study Mentor')}>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'visuals'}
                className="mentor-tab-btn"
                onClick={() => setActiveTab('visuals')}
              >
                <Sparkles size={14} />
                <span>{label('Visuals')}</span>
                {visuals.length > 0 && <bdi dir="ltr">({visuals.length})</bdi>}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'lookup'}
                className="mentor-tab-btn"
                onClick={() => setActiveTab('lookup')}
              >
                <Search size={14} />
                <span>{label('Lookup')}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'chat'}
                className="mentor-tab-btn"
                onClick={() => setActiveTab('chat')}
              >
                <MessageSquare size={14} />
                <span>{label('Ask Mentor')}</span>
              </button>
            </nav>

            <div className="mentor-body">
              {activeTab === 'visuals' && (
                <>
                  {visualsLoading ? (
                    <p className="mentor-empty">{label('Loading visual explanations…')}</p>
                  ) : visuals.length === 0 ? (
                    <p className="mentor-empty">
                      {label('No inventoried diagrams or animations on this page yet. Try Lookup or Ask Mentor.')}
                    </p>
                  ) : (
                    visuals.map((vis) => {
                      const isExpanded = expandedVisualId === vis.elementId;
                      const exp = vis.wave2Explanation;
                      const { title: visTitle, subtitle: visSubtitle } = splitVisualCaption(vis.caption);
                      const summaryText = exp?.summary || (visSubtitle ? `${visTitle} — ${visSubtitle}` : visTitle);
                      return (
                        <div key={vis.elementId} className="mentor-card">
                          <button
                            type="button"
                            className="mentor-vis-trigger"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedVisualId(isExpanded ? null : vis.elementId)
                            }
                          >
                            <div>
                              <div
                                className="mentor-vis-caption"
                                dir={isLatinFallbackText(visTitle) ? 'ltr' : undefined}
                              >
                                {visTitle}
                              </div>
                              {visSubtitle && (
                                <div
                                  className="mentor-vis-subcaption"
                                  dir={isLatinFallbackText(visSubtitle) ? 'ltr' : undefined}
                                >
                                  {visSubtitle}
                                </div>
                              )}
                              <div className="mentor-vis-meta">
                                <span>{label(vis.hasStepControls ? 'Interactive' : 'Diagram')}</span>
                              </div>
                            </div>
                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>

                          {isExpanded && (
                            <div className="mentor-vis-detail">
                              <div>
                                <p className="mentor-subhead">{label('Summary')}</p>
                                <p
                                  style={{ margin: 0 }}
                                  dir={isLatinFallbackText(summaryText) ? 'ltr' : undefined}
                                >
                                  {summaryText}
                                </p>
                              </div>

                              {exp?.keyElements && exp.keyElements.length > 0 && (
                                <div>
                                  <p className="mentor-subhead">{label('Key Elements')}</p>
                                  <ul className="mentor-list">
                                    {exp.keyElements.slice(0, 6).map((el, idx) => (
                                      <li key={idx} dir={isLatinFallbackText(el) ? 'ltr' : undefined}>
                                        {el}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {exp?.commonMistakes && exp.commonMistakes.length > 0 && (
                                <div>
                                  <p className="mentor-subhead">{label('Common Mistakes')}</p>
                                  <ul className="mentor-list">
                                    {exp.commonMistakes.slice(0, 4).map((m, idx) => (
                                      <li key={idx} dir={isLatinFallbackText(m) ? 'ltr' : undefined}>
                                        {m}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              <button
                                type="button"
                                className="mentor-secondary-btn"
                                onClick={() => handleHighlightOnPage(vis.selector)}
                              >
                                <Crosshair size={14} />
                                <span>{label('Highlight on page')}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </>
              )}

              {activeTab === 'lookup' && (
                <>
                  <form className="mentor-search-row" onSubmit={handleLookupSubmit}>
                    <input
                      type="search"
                      className="mentor-input"
                      value={lookupQuery}
                      onChange={(e) => setLookupQuery(e.target.value)}
                      placeholder={label('Search concepts, rules, or chapters…')}
                    />
                    <button
                      type="submit"
                      className="mentor-primary-btn"
                      disabled={lookupLoading || !lookupQuery.trim()}
                    >
                      <Search size={14} />
                      <span>{label('Search')}</span>
                    </button>
                  </form>

                  {!hasSearched ? (
                    <p className="mentor-empty">
                      {label('Type a concept (for example: FVG, liquidity sweep, or breaker block) to search LearnSMC offline.')}
                    </p>
                  ) : lookupLoading ? (
                    <p className="mentor-empty">{label('Thinking…')}</p>
                  ) : lookupResults.length === 0 ? (
                    <p className="mentor-empty">
                      {label('No matching curriculum notes found for that query.')}
                    </p>
                  ) : (
                    lookupResults.map((res) => (
                      <div key={`${res.shardId}-${res.citation.heading || res.title}`} className="mentor-card">
                        <div
                          style={{ fontSize: 13.5, fontWeight: 600 }}
                          dir={isLatinFallbackText(res.title) ? 'ltr' : undefined}
                        >
                          {res.title}
                        </div>
                        {res.citation.heading && (
                          <div
                            style={{ fontSize: 11.5, color: 'var(--mentor-ink-3)' }}
                            dir={isLatinFallbackText(res.citation.heading) ? 'ltr' : undefined}
                          >
                            {res.citation.heading}
                          </div>
                        )}
                        <p
                          style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: 'var(--mentor-ink-2)' }}
                          dir={isLatinFallbackText(res.snippet) ? 'ltr' : undefined}
                        >
                          {res.snippet}
                        </p>
                        <a
                          className="mentor-link"
                          href={formatLocalizedHref(res.citation.route, effectiveLocale)}
                        >
                          <BookOpen size={13} />
                          <span>{label('Open page')}</span>
                          <ExternalLink size={12} />
                        </a>
                      </div>
                    ))
                  )}
                </>
              )}

              {activeTab === 'chat' && (
                <>
                  {ctx.examLocked && (
                    <div className="mentor-card" role="status">
                      <div className="mentor-badge is-amber">
                        <Lock size={13} />
                        <span>{label('Exam Lock')}</span>
                      </div>
                      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>
                        {label('Exam in progress — submit your exam first to unlock question-by-question chapter review.')}
                      </p>
                    </div>
                  )}

                  {ctx.socraticOnly && (
                    <div className="mentor-badge is-green">
                      <span>{label('Chart Lab Socratic Mode — rules and hints only')}</span>
                    </div>
                  )}

                  {ctx.blindModeActive && (
                    <div className="mentor-badge is-amber">
                      <span>{label('Blind Mode active — date and symbol hidden')}</span>
                    </div>
                  )}

                  {!ctx.examLocked && (turns.length === 0 ? (
                    <p className="mentor-empty">
                      {label('Ask a question grounded in LearnSMC chapters, diagrams, and rulebooks.')}
                    </p>
                  ) : (
                    turns.map((turn) => {
                      const isTrapCard =
                        turn.intent === 'invalidation_trap' || turn.intent === 'socratic_hint';
                      const quizRevealed = Boolean(revealedQuizIds[turn.id]);

                      return (
                        <div
                          key={turn.id}
                          className={`mentor-msg ${turn.role === 'user' ? 'is-user' : 'is-assistant'}${isTrapCard ? ' is-trap' : ''}`}
                        >
                          {turn.role === 'assistant' && turn.engineBadge && (
                            <div className="mentor-msg-head">
                              <span>{label(turn.engineBadge)}</span>
                            </div>
                          )}

                          <div className="mentor-msg-text">
                            {turn.text.split('\n\n').map((para, pIdx) => (
                              <p
                                key={pIdx}
                                className="mentor-msg-para"
                                dir={isLatinFallbackText(para) ? 'ltr' : undefined}
                              >
                                {renderBdiText(para)}
                              </p>
                            ))}
                          </div>

                          {turn.quiz && (
                            <div className="mentor-quiz-box">
                              {turn.quiz.options && turn.quiz.options.length > 0 && (
                                <ul className="mentor-list">
                                  {turn.quiz.options.map((opt, idx) => (
                                    <li key={idx}>{opt}</li>
                                  ))}
                                </ul>
                              )}
                              {!quizRevealed ? (
                                <button
                                  type="button"
                                  className="mentor-secondary-btn"
                                  onClick={() =>
                                    setRevealedQuizIds((prev) => ({ ...prev, [turn.id]: true }))
                                  }
                                >
                                  <span>{label('Reveal Answer')}</span>
                                </button>
                              ) : (
                                <div>
                                  <strong>{turn.quiz.answer}</strong>
                                  {turn.quiz.explanation && (
                                    <p style={{ margin: '4px 0 0', color: 'var(--mentor-ink-2)' }}>
                                      {turn.quiz.explanation}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          )}

                          {turn.citations && turn.citations.length > 0 && (
                            <div className="mentor-citations">
                              {turn.citations.map((cit, idx) => (
                                <div key={idx} className="mentor-citation-item">
                                  <a
                                    className="mentor-link"
                                    href={formatLocalizedHref(cit.route, effectiveLocale)}
                                  >
                                    <span>{cit.title}</span>
                                    <ExternalLink size={11} />
                                  </a>
                                </div>
                              ))}
                            </div>
                          )}

                          {turn.relatedConcepts && turn.relatedConcepts.length > 0 && (
                            <div className="mentor-kg-pills">
                              {turn.relatedConcepts.map((pill, idx) => (
                                <a
                                  key={`${pill.label}-${idx}`}
                                  className="mentor-kg-pill"
                                  data-kg-pill={pill.relation}
                                  href={formatLocalizedHref(pill.route, effectiveLocale)}
                                >
                                  <span>{pill.label}</span>
                                  <span className="mentor-kg-rel">{pill.relation}</span>
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })
                  ))}

                  {chatLoading && (
                    <div className="mentor-msg is-assistant">
                      <p className="mentor-msg-text">{label('Thinking…')}</p>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </>
              )}
            </div>

            {activeTab === 'chat' && (
              <>
                <div className="mentor-arcade-strip">
                  <button
                    type="button"
                    className={`mentor-arcade-chip${viewportCtx.activeVisual ? ' is-active' : ''}`}
                    disabled={ctx.examLocked || chatLoading}
                    onClick={() =>
                      handleQuickAction(
                        viewportCtx.activeVisual
                          ? `Explain this diagram: ${viewportCtx.activeVisual.title}`
                          : `Explain the visual or concept in ${ctx.pageTitle}`,
                      )
                    }
                  >
                    {label('Explain Visual')}
                  </button>
                  <button
                    type="button"
                    className="mentor-arcade-chip"
                    disabled={ctx.examLocked || chatLoading}
                    onClick={() =>
                      handleQuickAction(`What is the invalidation rule and common mistake for ${ctx.pageTitle}?`)
                    }
                  >
                    {label('Invalidation')}
                  </button>
                  <button
                    type="button"
                    className="mentor-arcade-chip"
                    disabled={ctx.examLocked || chatLoading}
                    onClick={() => handleQuickAction(`Quiz me on ${ctx.pageTitle}`)}
                  >
                    {label('Quiz Me')}
                  </button>
                  <button
                    type="button"
                    className="mentor-arcade-chip"
                    disabled={ctx.examLocked || chatLoading}
                    onClick={() => setLocaleOverride(effectiveLocale === 'ur' ? 'en' : 'ur')}
                  >
                    {effectiveLocale === 'ur' ? 'English (EN)' : 'Urdu (UR)'}
                  </button>
                </div>

                <form className="mentor-composer" onSubmit={handleSendChat}>
                  <div className="mentor-search-row">
                    <input
                      type="text"
                      className="mentor-input"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      disabled={ctx.examLocked || chatLoading}
                      placeholder={label('Ask about this chapter, rule, or diagram…')}
                    />
                    <button
                      type="submit"
                      className="mentor-primary-btn"
                      disabled={ctx.examLocked || chatLoading || !chatInput.trim()}
                    >
                      <Send size={14} />
                      <span>{label('Send')}</span>
                    </button>
                    {!ctx.examLocked && turns.length > 0 && (
                      <button
                        type="button"
                        className="mentor-secondary-btn mentor-clear-btn"
                        aria-label={label('Clear')}
                        onClick={handleClearChat}
                      >
                        <Trash2 size={13} />
                        <span>{label('Clear')}</span>
                      </button>
                    )}
                  </div>
                </form>
              </>
            )}

            <footer className="mentor-footer">
              {label('Educational study reference only — not financial advice or live trade signals.')}
            </footer>
          </div>
        </aside>
      </div>
    </div>,
    document.body,
  );
};

export default MentorDrawer;
