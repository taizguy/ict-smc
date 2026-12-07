import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  HelpCircle,
  Magnet,
  MapPin,
  Minus,
  MousePointer,
  RotateCcw,
  ShieldAlert,
  Square,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import '../../styles/practice-v2.css';
import { useTranslation } from '../../i18n/TranslationProvider';
import { DRILL_PACK_SUMMARIES, loadDrillPack } from '../../data/practiceV2/drills';
import type {
  ChartDrillPack,
  DrawTool,
  GradeResult,
  ToolMode,
  UserMark,
} from '../../types/practiceV2';
import { gradeDrillBoard } from '../../utils/practiceV2/drillGrader';
import { LightweightPracticeChart } from './chart/LightweightPracticeChart';

const PROGRESS_KEY = 'learnsmc:practiceV2:drills:v2';

interface StoredProgress {
  [drillSlug: string]: {
    passedBoardIds: string[];
    lastBoardIndex?: number;
  };
}

function readProgress(): StoredProgress {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as StoredProgress) : {};
  } catch {
    return {};
  }
}

function writeProgress(slug: string, boardId: string, boardIndex: number) {
  if (typeof window === 'undefined') return;
  try {
    const prev = readProgress();
    const entry = prev[slug] ?? { passedBoardIds: [] };
    const passedSet = new Set(entry.passedBoardIds);
    if (boardId) passedSet.add(boardId);
    prev[slug] = {
      passedBoardIds: [...passedSet],
      lastBoardIndex: boardIndex,
    };
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(prev));
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

export interface ChartLabWorkspaceProps {
  slug: string;
  onBackToHub?: () => void;
  onSelectDrill?: (nextSlug: string) => void;
}

export const ChartLabWorkspace: React.FC<ChartLabWorkspaceProps> = ({
  slug,
  onBackToHub,
  onSelectDrill,
}) => {
  const { locale, href } = useTranslation();
  const ur = locale === 'ur';
  const nIdx = ur ? 1 : 0;
  const T = (en: string, u: string) => (ur ? u : en);

  const [pack, setPack] = useState<ChartDrillPack | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [boardIndex, setBoardIndex] = useState(0);
  const [passedIds, setPassedIds] = useState<string[]>([]);

  // Default strictly to Crosshair/Pan so user intentionally selects the drawing tool
  const [activeTool, setActiveTool] = useState<ToolMode>('pan');
  // Magnet is OFF by default so learners place freehand price/time coordinates
  const [magnetEnabled, setMagnetEnabled] = useState(false);
  const [marks, setMarks] = useState<UserMark[]>([]);
  const [selectedMarkId, setSelectedMarkId] = useState<string | null>(null);
  const [claimedNoSetup, setClaimedNoSetup] = useState(false);

  const [gradeResult, setGradeResult] = useState<GradeResult | null>(null);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [showSolution, setShowSolution] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const abort = new AbortController();
    setLoadError(false);
    setPack(null);
    loadDrillPack(slug, abort.signal)
      .then((loaded) => {
        if (!loaded) {
          setLoadError(true);
          return;
        }
        setPack(loaded);
        const saved = readProgress()[slug];
        setPassedIds(saved?.passedBoardIds ?? []);
        const startIdx =
          saved?.lastBoardIndex != null &&
          saved.lastBoardIndex >= 0 &&
          saved.lastBoardIndex < loaded.boards.length
            ? saved.lastBoardIndex
            : 0;
        setBoardIndex(startIdx);
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') setLoadError(true);
      });
    return () => abort.abort();
  }, [slug]);

  const board = pack?.boards[boardIndex];

  useEffect(() => {
    if (!board) return;
    setActiveTool('pan');
    setMarks([]);
    setSelectedMarkId(null);
    setClaimedNoSetup(false);
    setGradeResult(null);
    setHintLevel(0);
    setShowSolution(false);
    setDrawerOpen(false);
  }, [board?.id]);

  const handleAddMark = useCallback((mark: UserMark) => {
    setClaimedNoSetup(false);
    setGradeResult(null);
    setDrawerOpen(false);
    setMarks((prev) => [...prev, mark]);
    setSelectedMarkId(mark.id);
  }, []);

  const handleUpdateMark = useCallback((updated: UserMark) => {
    setGradeResult(null);
    setMarks((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  }, []);

  const handleUndo = useCallback(() => {
    setGradeResult(null);
    setMarks((prev) => {
      const next = prev.slice(0, -1);
      setSelectedMarkId(next[next.length - 1]?.id ?? null);
      return next;
    });
  }, []);

  const handleDeleteSelected = useCallback(() => {
    setGradeResult(null);
    setMarks((prev) => {
      if (!selectedMarkId) return prev.slice(0, -1);
      const next = prev.filter((m) => m.id !== selectedMarkId);
      setSelectedMarkId(null);
      return next;
    });
  }, [selectedMarkId]);

  const handleReset = useCallback(() => {
    setMarks([]);
    setSelectedMarkId(null);
    setClaimedNoSetup(false);
    setGradeResult(null);
    setShowSolution(false);
    setDrawerOpen(false);
  }, []);

  // Keyboard shortcuts: Esc, 1, 2, 3, M, Del/Backspace, Ctrl+Z
  useEffect(() => {
    if (!board) return;
    const isAllowed = (tool: DrawTool) => board.allowedTools.includes(tool);
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('input,textarea,select,[contenteditable=true]')) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }
      if (e.key === 'Escape') {
        setActiveTool('pan');
        return;
      }
      if (e.key === '1' && isAllowed('point')) {
        setActiveTool('point');
        return;
      }
      if (e.key === '2' && isAllowed('box')) {
        setActiveTool('box');
        return;
      }
      if (e.key === '3' && isAllowed('ray')) {
        setActiveTool('ray');
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        setMagnetEnabled((v) => !v);
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedMarkId || marks.length > 0) {
          e.preventDefault();
          handleDeleteSelected();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [board, selectedMarkId, marks.length, handleUndo, handleDeleteSelected]);

  const handleToggleNoSetup = () => {
    setGradeResult(null);
    setClaimedNoSetup((prev) => {
      const next = !prev;
      if (next) {
        setMarks([]);
        setSelectedMarkId(null);
      }
      return next;
    });
  };

  const handleCheck = () => {
    if (!board) return;
    const res = gradeDrillBoard(board, marks, claimedNoSetup);
    setGradeResult(res);
    setDrawerOpen(true);
    if (res.tier === 'pass') {
      setPassedIds((prev) => (prev.includes(board.id) ? prev : [...prev, board.id]));
      writeProgress(slug, board.id, boardIndex);
    }
  };

  const handleOpenHint = () => {
    setHintLevel((prev) => (prev === 0 ? 1 : prev === 1 ? 2 : 2));
    setDrawerOpen(true);
  };

  const handleHubLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      onBackToHub &&
      !e.defaultPrevented &&
      e.button === 0 &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey
    ) {
      e.preventDefault();
      onBackToHub();
    }
  };

  const counterText = useMemo(() => {
    if (!board) return '';
    if (board.targets.length === 0) {
      return claimedNoSetup
        ? T('No Setup', 'کوئی سیٹ اپ نہیں')
        : T(`Marks: ${marks.length}`, `نشانات: ${marks.length}`);
    }
    return T(
      `Marked: ${marks.length} / ${board.targets.length}`,
      `نشان زد: ${marks.length} / ${board.targets.length}`,
    );
  }, [board, claimedNoSetup, marks.length, ur]);

  if (loadError) {
    return (
      <div className="pv2-error">
        <p>{T('Drill pack could not be loaded.', 'ڈرل پیک لوڈ نہیں ہو سکا۔')}</p>
        <a
          className="pv2-back-link"
          href={href('/tools/chartlab/')}
          onClick={handleHubLinkClick}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          {T('Back to Chart Lab Hub', 'چارٹ لیب ہب پر واپس جائیں')}
        </a>
      </div>
    );
  }

  if (!pack || !board) {
    return (
      <div className="pv2-loading">
        {T('Loading terminal chart drill…', 'ٹرمینل چارٹ ڈرل لوڈ ہو رہی ہے…')}
      </div>
    );
  }

  const hasNext = boardIndex < pack.boards.length - 1;
  const canCheck = marks.length > 0 || claimedNoSetup;
  const isToolAllowed = (tool: DrawTool) => board.allowedTools.includes(tool);
  const kindLabel =
    board.kind === 'clean'
      ? T('Clean Setup', 'واضح مثال')
      : board.kind === 'nuance'
        ? T('Nuance', 'باریکی')
        : board.kind === 'trap'
          ? T('Trap Check', 'جال کی جانچ')
          : board.kind === 'historical'
            ? T('Real NQ=F', 'حقیقی NQ=F')
            : T('Multi-Case', 'انتخابی مشق');

  return (
    <section className="pv2-terminal" aria-label={pack.title[nIdx]}>
      {/* Quick Scenario Switcher Strip */}
      <nav className="pv2-drill-switcher" aria-label={T('Chart Lab scenarios', 'چارٹ لیب کی مشقیں')}>
        <span className="pv2-switcher-label">{T('Drills:', 'مشقیں:')}</span>
        {DRILL_PACK_SUMMARIES.map((d) => (
          <a
            key={d.slug}
            href={href(`/tools/chartlab/?drill=${d.slug}`)}
            aria-current={d.slug === slug ? 'page' : undefined}
            className="pv2-switch-pill"
            onClick={(e) => {
              if (
                onSelectDrill &&
                !e.defaultPrevented &&
                e.button === 0 &&
                !e.metaKey &&
                !e.ctrlKey &&
                !e.shiftKey &&
                !e.altKey
              ) {
                e.preventDefault();
                onSelectDrill(d.slug);
              }
            }}
          >
            <span>{d.title[nIdx]}</span>
            <span className="pv2-switch-tf">{d.instrument}</span>
          </a>
        ))}
      </nav>

      {/* Compact Top Terminal Bar */}
      <header className="pv2-topbar">
        <div className="pv2-top-left">
          <a
            className="pv2-back-link"
            href={href('/tools/chartlab/')}
            onClick={handleHubLinkClick}
            title={T('All Chart Lab Studies', 'چارٹ لیب کے تمام مطالعات')}
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>{T('Hub', 'ہب')}</span>
          </a>
          <span className="pv2-sep" aria-hidden="true">/</span>
          <a
            className="pv2-back-link"
            href={href(`/learn/${pack.chapterSlug}/`)}
          >
            <span>{T('Back to chapter', 'سبق پر واپس')}</span>
          </a>
          <span className="pv2-symbol-pill" dir="ltr">
            {board.instrument} · {board.timeframe}
          </span>
          <span className={`pv2-kind-badge is-${board.kind}`}>{kindLabel}</span>
          <p className="pv2-task-line">{board.prompt[nIdx]}</p>
        </div>

        <div className="pv2-top-right">
          <span className="pv2-counter">{counterText}</span>

          <div
            className="pv2-board-pills"
            role="tablist"
            aria-label={T('Drill boards', 'مشقی بورڈز')}
          >
            {pack.boards.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                role="tab"
                aria-selected={idx === boardIndex}
                aria-current={idx === boardIndex ? 'step' : undefined}
                className={`pv2-board-pill${passedIds.includes(b.id) ? ' is-passed' : ''}`}
                onClick={() => setBoardIndex(idx)}
                title={b.title[nIdx]}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          {board.allowNoSetup && (
            <button
              type="button"
              className="pv2-top-btn is-nosetup"
              aria-pressed={claimedNoSetup}
              onClick={handleToggleNoSetup}
            >
              <ShieldAlert size={14} aria-hidden="true" />
              <span>{T('No Valid Setup', 'کوئی موزوں سیٹ اپ نہیں')}</span>
            </button>
          )}

          <button
            type="button"
            className="pv2-top-btn"
            onClick={handleOpenHint}
          >
            <HelpCircle size={14} aria-hidden="true" />
            <span>
              {hintLevel === 0
                ? T('Hint', 'اشارہ')
                : hintLevel === 1
                  ? T('Hint 2', 'اشارہ 2')
                  : T('Hints', 'اشارے')}
            </span>
          </button>

          <button
            type="button"
            className="pv2-check-cta"
            disabled={!canCheck}
            onClick={handleCheck}
          >
            {T('Check Answer', 'جواب جانچیں')}
          </button>
        </div>
      </header>

      {/* Slim Left Drawing Rail (~46px) + Main Lightweight-Charts Stage */}
      <div className="pv2-stage-row">
        <div
          className="pv2-left-rail"
          role="toolbar"
          aria-label={T('Chart drawing tools', 'چارٹ ڈرائنگ ٹولز')}
        >
          <button
            type="button"
            className="pv2-rail-btn"
            aria-pressed={activeTool === 'pan'}
            title={T('Crosshair / Pan & Select [Esc]', 'کراس ہیئر / پین اور انتخاب [Esc]')}
            aria-label={T('Crosshair / Pan & Select [Esc]', 'کراس ہیئر / پین اور انتخاب [Esc]')}
            onClick={() => setActiveTool('pan')}
          >
            <MousePointer size={17} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="pv2-rail-btn"
            disabled={!isToolAllowed('point')}
            aria-pressed={activeTool === 'point'}
            title={T('Marker Pin [1]', 'مارکر پن [1]')}
            aria-label={T('Marker Pin [1]', 'مارکر پن [1]')}
            onClick={() => setActiveTool('point')}
          >
            <MapPin size={17} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="pv2-rail-btn"
            disabled={!isToolAllowed('box')}
            aria-pressed={activeTool === 'box'}
            title={T('Zone Box [2]', 'زون باکس [2]')}
            aria-label={T('Zone Box [2]', 'زون باکس [2]')}
            onClick={() => setActiveTool('box')}
          >
            <Square size={17} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="pv2-rail-btn"
            disabled={!isToolAllowed('ray')}
            aria-pressed={activeTool === 'ray'}
            title={T('Horizontal Ray [3]', 'افقی رے [3]')}
            aria-label={T('Horizontal Ray [3]', 'افقی رے [3]')}
            onClick={() => setActiveTool('ray')}
          >
            <Minus size={17} aria-hidden="true" />
          </button>

          <div className="pv2-rail-sep" aria-hidden="true" />

          <button
            type="button"
            className="pv2-rail-btn"
            aria-pressed={magnetEnabled}
            title={T('OHLC Magnet [M] (Off by default)', 'OHLC میگنیٹ [M]')}
            aria-label={T('OHLC Magnet [M]', 'OHLC میگنیٹ [M]')}
            onClick={() => setMagnetEnabled((v) => !v)}
          >
            <Magnet size={17} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="pv2-rail-btn"
            disabled={marks.length === 0}
            title={T('Undo [Ctrl+Z]', 'واپس [Ctrl+Z]')}
            aria-label={T('Undo [Ctrl+Z]', 'واپس [Ctrl+Z]')}
            onClick={handleUndo}
          >
            <Undo2 size={17} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="pv2-rail-btn"
            disabled={marks.length === 0}
            title={T('Delete Selected [Del]', 'منتخب نشان ہٹائیں [Del]')}
            aria-label={T('Delete Selected [Del]', 'منتخب نشان ہٹائیں [Del]')}
            onClick={handleDeleteSelected}
          >
            <Trash2 size={17} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="pv2-rail-btn"
            disabled={marks.length === 0 && !claimedNoSetup && !showSolution}
            title={T('Reset Board', 'بورڈ ری سیٹ')}
            aria-label={T('Reset Board', 'بورڈ ری سیٹ')}
            onClick={handleReset}
          >
            <RotateCcw size={17} aria-hidden="true" />
          </button>
        </div>

        <LightweightPracticeChart
          boardId={board.id}
          bars={board.bars}
          priceDecimals={board.priceDecimals}
          tickSize={board.tickSize}
          instrument={board.instrument}
          timeframe={board.timeframe}
          contextOverlays={board.contextOverlays}
          spotlightRange={hintLevel >= 2 ? board.spotlightRange : undefined}
          activeTool={activeTool}
          magnetEnabled={magnetEnabled}
          marks={marks}
          selectedMarkId={selectedMarkId}
          gradeResult={gradeResult}
          showSolution={showSolution}
          solutionTargets={board.targets}
          locale={locale}
          onAddMark={handleAddMark}
          onUpdateMark={handleUpdateMark}
          onSelectMark={setSelectedMarkId}
        />

        {/* Floating Feedback Toast / Drawer (hidden while drawing) */}
        {drawerOpen && (
          <aside
            className="pv2-feedback-drawer"
            role="status"
            aria-live="polite"
          >
            <div className="pv2-drawer-head">
              <p className="pv2-drawer-title">
                {board.title[nIdx]}
              </p>
              <button
                type="button"
                className="pv2-drawer-close"
                aria-label={T('Close feedback', 'فیڈبیک بند کریں')}
                onClick={() => setDrawerOpen(false)}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>

            {gradeResult && (
              <div className={`pv2-grade-card is-${gradeResult.tier}`}>
                <h3>{gradeResult.headline[nIdx]}</h3>
                <p>{gradeResult.detail[nIdx]}</p>
              </div>
            )}

            {hintLevel >= 1 && (
              <div className="pv2-hint-box">
                <strong>{T('Hint 1:', 'اشارہ 1:')}</strong> {board.hint1[nIdx]}
              </div>
            )}

            {hintLevel >= 2 && (
              <div className="pv2-hint-box">
                <strong>{T('Hint 2:', 'اشارہ 2:')}</strong> {board.hint2[nIdx]}
              </div>
            )}

            {showSolution && (
              <div className="pv2-hint-box">
                <strong>{T('Reference:', 'حوالہ:')}</strong> {board.solutionSummary[nIdx]}
              </div>
            )}

            <div className="pv2-drawer-actions">
              {hintLevel < 2 && (
                <button
                  type="button"
                  className="pv2-drawer-btn"
                  onClick={() => setHintLevel((l) => (l === 0 ? 1 : 2))}
                >
                  <HelpCircle size={14} aria-hidden="true" />
                  <span>
                    {hintLevel === 0
                      ? T('Show Hint 1', 'اشارہ 1 دیکھیں')
                      : T('Hint 2 (Zoom)', 'اشارہ 2 (زوم)')}
                  </span>
                </button>
              )}

              <button
                type="button"
                className="pv2-drawer-btn"
                aria-pressed={showSolution}
                onClick={() => setShowSolution((v) => !v)}
              >
                <Eye size={14} aria-hidden="true" />
                <span>
                  {showSolution
                    ? T('Hide Solution', 'حل چھپائیں')
                    : T('Show Solution', 'حل دیکھیں')}
                </span>
              </button>

              {gradeResult?.tier === 'pass' && hasNext && (
                <button
                  type="button"
                  className="pv2-drawer-btn is-primary"
                  onClick={() => setBoardIndex((i) => i + 1)}
                >
                  <span>{T('Next Board', 'اگلا بورڈ')}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              )}
            </div>
          </aside>
        )}
      </div>

      <footer className="pv2-footer-note">
        <span>
          {board.dataSource === 'historical-nq' ? (
            <>
              {T(
                `Historical NQ=F (Nasdaq-100 Futures · ${board.bars.length} bars · NY time) — selected historical example, not a verified trade or live signal. Data source: `,
                `تاریخی NQ=F (نیسڈیک-100 فیوچرز · ${board.bars.length} کینڈلز · نیویارک وقت) — منتخب تاریخی مثال، تصدیق شدہ ٹریڈ یا لائیو سگنل نہیں۔ ڈیٹا ماخذ: `,
              )}
              <a href="https://finance.yahoo.com/quote/NQ%3DF/" target="_blank" rel="noopener noreferrer" translate="no">
                Yahoo Finance · NQ=F
              </a>
              {' · '}
              <a href="https://www.tradingview.com/lightweight-charts/" target="_blank" rel="noopener noreferrer" translate="no">
                TradingView Lightweight Charts™
              </a>
            </>
          ) : (
            T(
              `Synthetic teaching OHLC dataset (${board.bars.length} bars · NY time) — educational drill only, not live market orders or signals.`,
              `فرضی تدریسی OHLC ڈیٹا (${board.bars.length} کینڈلز · نیویارک وقت) — صرف تعلیمی مشق، لائیو آرڈر یا سگنل نہیں۔`,
            )
          )}
        </span>
        <span>
          {T(
            'Wheel: zoom H+V · Shift+Wheel / Price Axis: zoom vertical · Esc: pan/select · M: magnet',
            'اسکرول: افقی+عمودی زوم · Shift+اسکرول: عمودی زوم · Esc: پین · M: میگنیٹ',
          )}
        </span>
      </footer>
    </section>
  );
};

export default ChartLabWorkspace;
