import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Crosshair,
  ExternalLink,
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
  type MentorSearchResult,
  type VisualInventoryItem,
} from '../../utils/mentor/mentorBrainClient';
import {
  clearMentorSession,
  getMentorPageContext,
  loadMentorSession,
  saveMentorSession,
  type MentorChatCitation,
  type MentorChatTurn,
  type MentorPageContext,
} from '../../utils/mentor/mentorContext';

export type MentorTab = 'visuals' | 'lookup' | 'chat';

interface MentorDrawerProps {
  onClose: () => void;
  initialTab?: MentorTab;
  initialElementId?: string;
  initialQuery?: string;
}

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
  "Answered directly from LearnSMC's offline curriculum index.": 'LearnSMC کے آف لائن نصابی انڈیکس سے براہِ راست جواب دیا گیا۔',
  'No matching curriculum notes found. Try rephrasing with an ICT/SMC term.': 'کوئی متعلقہ نصابی نوٹ نہیں ملا۔ کسی ICT/SMC اصطلاح کے ساتھ دوبارہ کوشش کریں۔',
  'Educational study reference only — not financial advice or live trade signals.': 'صرف تعلیمی مطالعے کے لیے — یہ مالی مشورہ یا لائیو ٹریڈ سگنل نہیں ہے۔',
  'Interactive': 'انٹرایکٹو',
  'Diagram': 'ڈایاگرام',
  'Open page': 'صفحہ کھولیں',
  'Ask a question grounded in LearnSMC chapters, diagrams, and rulebooks.': 'LearnSMC کے ابواب، ڈایاگرامز اور اصولوں کی روشنی میں سوال پوچھیں۔',
};

function formatLocalizedHref(route: string, locale: 'en' | 'ur'): string {
  const clean = route.startsWith('/') ? route : `/${route}`;
  if (locale === 'ur' && !clean.startsWith('/ur/')) {
    return `/ur${clean}`;
  }
  return clean;
}

function buildOfflineReply(
  results: MentorSearchResult[],
  notePrefix: string,
  emptyMessage: string,
): { text: string; citations: MentorChatCitation[] } {
  if (!results.length) {
    return { text: emptyMessage, citations: [] };
  }
  const lines = results.slice(0, 3).map((item, idx) => `${idx + 1}. ${item.title}: ${item.snippet}`);
  return {
    text: `${notePrefix}\n\n${lines.join('\n\n')}`,
    citations: results.slice(0, 3).map((r) => r.citation),
  };
}

export const MentorDrawer: React.FC<MentorDrawerProps> = ({
  onClose,
  initialTab = 'visuals',
  initialElementId,
  initialQuery = '',
}) => {
  const [ctx, setCtx] = useState<MentorPageContext>(() => getMentorPageContext());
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

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const label = (en: string) => (ctx.locale === 'ur' ? UR_COPY[en] || en : en);

  useEffect(() => {
    setCtx(getMentorPageContext());
  }, []);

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
      if (e.key === 'Escape') onClose();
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

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = chatInput.trim();
    if (!question || chatLoading || ctx.examLocked) return;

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
      const snippets = await searchMentorBrain(question, ctx.route, 4);
      let assistantText = '';
      let mode: 'static' | 'live' = 'static';
      let citations: MentorChatCitation[] = snippets.slice(0, 3).map((s) => s.citation);

      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 12000);

      try {
        const res = await fetch('/api/mentor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            question,
            context: ctx,
            snippets: snippets.map((s) => ({
              title: s.title,
              route: s.route,
              snippet: s.snippet,
              quote: s.citation.quote,
              heading: s.citation.heading,
            })),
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
            if (Array.isArray(data.citations) && data.citations.length > 0) {
              citations = data.citations;
            }
          }
        }
      } catch {
        window.clearTimeout(timer);
      }

      if (!assistantText) {
        const offline = buildOfflineReply(
          snippets,
          label("Answered directly from LearnSMC's offline curriculum index."),
          label('No matching curriculum notes found. Try rephrasing with an ICT/SMC term.'),
        );
        assistantText = offline.text;
        citations = offline.citations;
        mode = 'static';
      }

      const assistantTurn: MentorChatTurn = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: assistantText,
        createdAt: Date.now(),
        mode,
        citations,
      };
      const finalTurns = [...nextWithUser, assistantTurn].slice(-20);
      setTurns(finalTurns);
      saveMentorSession(finalTurns);
    } finally {
      setChatLoading(false);
    }
  };

  const handleClearChat = () => {
    clearMentorSession();
    setTurns([]);
  };

  return createPortal(
    <div
      className="mentor-drawer-root"
      dir={ctx.locale === 'ur' ? 'rtl' : 'ltr'}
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
          <header className="mentor-header">
            <div className="mentor-title-wrap">
              <p className="mentor-eyebrow">LearnSMC</p>
              <h2 className="mentor-title">{label('LearnSMC Study Mentor')}</h2>
              <p className="mentor-subtitle">{ctx.pageTitle}</p>
            </div>
            <button
              type="button"
              className="mentor-close-btn"
              onClick={onClose}
              aria-label={label('Close')}
            >
              <X size={18} />
            </button>
          </header>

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
              {visuals.length > 0 && (
                <bdi dir="ltr">({visuals.length})</bdi>
              )}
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
                            <div className="mentor-vis-caption">{vis.caption}</div>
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
                              <p style={{ margin: 0 }}>{exp?.summary || vis.caption}</p>
                            </div>

                            {exp?.keyElements && exp.keyElements.length > 0 && (
                              <div>
                                <p className="mentor-subhead">{label('Key Elements')}</p>
                                <ul className="mentor-list">
                                  {exp.keyElements.slice(0, 6).map((el, idx) => (
                                    <li key={idx}>{el}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {exp?.commonMistakes && exp.commonMistakes.length > 0 && (
                              <div>
                                <p className="mentor-subhead">{label('Common Mistakes')}</p>
                                <ul className="mentor-list">
                                  {exp.commonMistakes.slice(0, 4).map((m, idx) => (
                                    <li key={idx}>{m}</li>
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
                      <div style={{ fontSize: 13.5, fontWeight: 600 }}>{res.title}</div>
                      {res.citation.heading && (
                        <div style={{ fontSize: 11.5, color: 'var(--mentor-ink-3)' }}>
                          {res.citation.heading}
                        </div>
                      )}
                      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: 'var(--mentor-ink-2)' }}>
                        {res.snippet}
                      </p>
                      <a
                        className="mentor-link"
                        href={formatLocalizedHref(res.citation.route, ctx.locale)}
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
                      <span>Exam Lock</span>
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

                {turns.length === 0 ? (
                  <p className="mentor-empty">
                    {label('Ask a question grounded in LearnSMC chapters, diagrams, and rulebooks.')}
                  </p>
                ) : (
                  turns.map((turn) => (
                    <div
                      key={turn.id}
                      className={`mentor-msg ${turn.role === 'user' ? 'is-user' : 'is-assistant'}`}
                    >
                      <p className="mentor-msg-text">{turn.text}</p>
                      {turn.citations && turn.citations.length > 0 && (
                        <div className="mentor-citations">
                          {turn.citations.map((cit, idx) => (
                            <div key={idx} className="mentor-citation-item">
                              <a
                                className="mentor-link"
                                href={formatLocalizedHref(cit.route, ctx.locale)}
                              >
                                <span>{cit.title}</span>
                                <ExternalLink size={11} />
                              </a>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}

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
              </div>
              {turns.length > 0 && (
                <button
                  type="button"
                  className="mentor-secondary-btn"
                  onClick={handleClearChat}
                >
                  <Trash2 size={13} />
                  <span>{label('Clear')}</span>
                </button>
              )}
            </form>
          )}

          <footer className="mentor-footer">
            {label('Educational study reference only — not financial advice or live trade signals.')}
          </footer>
        </aside>
      </div>
    </div>,
    document.body,
  );
};

export default MentorDrawer;
