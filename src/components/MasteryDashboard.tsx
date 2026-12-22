import React, { useState } from 'react';
import { quizzes } from '../data/quizzesData';
import { getMpStrings, type MpStrings } from '../data/masteryProfileI18n';
import { useTranslation } from '../i18n/TranslationProvider';
import { PASS_THRESHOLD, useOperatorProgress } from '../hooks/useOperatorProgress';
import { MASTERY_EXAMS } from '../utils/workbenchToolRoutes';
import { DataPortabilityPanel } from './profile/DataPortabilityPanel';
import { ReadinessGauge } from './profile/ReadinessGauge';
import { Notice } from './ToolUI';

export interface MasteryDashboardProps {
  initialSubTab?: 'cockpit' | 'roadmap' | 'quiz';
  initialExamSlug?: string;
  onSelectTab?: (tab: string) => void;
  onNavigateUrl?: (url: string) => void;
}

type PartFilter = 'all' | 'in_progress' | 'completed' | 'not_started' | 'exam_ready';
const TIER_MINS = [0, 10, 25, 45, 70, 90] as const;
const B = ({ c }: { c: React.ReactNode }) => <bdi dir="ltr">{c}</bdi>;
const AR = <span aria-hidden="true">↗</span>;

export const MasteryDashboard: React.FC<MasteryDashboardProps> = ({ initialSubTab = 'cockpit', initialExamSlug }) => {
  const { href, locale } = useTranslation();
  const L = getMpStrings(locale);
  const op = useOperatorProgress();
  const tab: 'cockpit' | 'roadmap' | 'quiz' = initialExamSlug ? 'quiz' : initialSubTab;
  const examIdx = Math.max(0, MASTERY_EXAMS.findIndex((e) => e.slug === initialExamSlug));
  const quiz = quizzes[examIdx];
  const prior = op.examSummaries[examIdx]?.attempt;

  const [partFilter, setPartFilter] = useState<PartFilter>('all');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  React.useEffect(() => {
    if (!op.mounted) return;
    setAnswers(prior?.answers || {});
    setSubmitted(Boolean(prior?.submitted));
    setStatusMsg('');
  }, [op.mounted, quiz.id, prior]);

  const calcScore = (a: Record<string, number>) =>
    quiz.questions.length ? (quiz.questions.filter((q) => a[q.id] === q.correctIndex).length / quiz.questions.length) * 100 : 0;
  const correctCount = quiz.questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const score = calcScore(answers);
  const allAnswered = quiz.questions.every((q) => Number.isInteger(answers[q.id]) && answers[q.id] >= 0 && answers[q.id] < q.options.length);
  const answeredCount = Object.keys(answers).length;
  const canReset = answeredCount > 0 || submitted;

  const counts = { all: op.partSummaries.length, in_progress: 0, completed: 0, not_started: 0, exam_ready: 0 };
  for (const p of op.partSummaries) {
    counts[p.status]++;
    if (p.isExamReady) counts.exam_ready++;
  }
  const filteredParts = op.partSummaries.filter((p) => (partFilter === 'all' ? true : partFilter === 'exam_ready' ? p.isExamReady : p.status === partFilter));

  const diagnostics: { id: string; title: string; detail: string; route: string }[] = [];
  op.examSummaries.forEach((ex) => {
    if (ex.submitted && !ex.passed && ex.score !== null) diagnostics.push({ id: ex.meta.id, title: ex.meta.title, detail: `${L.rr} (${ex.score.toFixed(0)}%)`, route: ex.route });
  });
  op.partSummaries.forEach((p) => {
    if (p.status === 'completed' && !p.examPassed) diagnostics.push({ id: `r-${p.slug}`, title: p.part, detail: L.rx, route: p.mappedExam.route });
    else if (p.status === 'in_progress' && p.nextUnfinishedChapter) diagnostics.push({ id: `n-${p.slug}`, title: p.part, detail: `${L.nm}: ${p.nextUnfinishedChapter.title}`, route: `/learn/${p.nextUnfinishedChapter.slug}/` });
  });

  const ctaHref = op.nextUnfinishedChapter ? href(`/learn/${op.nextUnfinishedChapter.slug}/`) : href('/tools/profile/exams/foundations-mechanics/');
  const ctaLabel = op.isZeroState ? L.c1 : op.nextUnfinishedChapter ? `${L.rs}: ${op.nextUnfinishedChapter.title}` : L.fn;
  const crossLabs = [
    ['/tools/chartlab/', L.cl, '', `${op.telemetry.chartLab.masteredCount}/${op.telemetry.chartLab.totalCount}`, L.sk, `${op.telemetry.chartLab.streakDays}d`],
    ['/tools/knowledge-graph/', L.kg, L.rc, op.telemetry.knowledgeGraph.recallPassedCount, L.du, op.telemetry.knowledgeGraph.reviewDueCount],
    ['/tools/backtest/', L.bt, L.td, op.telemetry.backtestLab.closedTradesCount, L.pr, `${op.telemetry.backtestLab.processScore}%`],
  ] as const;

  const eb = (att: { submitted: boolean; score: number } | null, pass: boolean, fallback: string) => (
    <span className={`op-badge ${att?.submitted ? (pass ? 'op-badge--pass' : 'op-badge--fail') : 'op-badge--neutral'}`}>
      {att?.submitted ? <><B c={`${att.score.toFixed(0)}%`} /> · {pass ? L.ps : L.rt}</> : fallback}
    </span>
  );

  return (
    <div className="op-shell op-stack">
      <header className="op-card">
        <div className="op-row-between">
          <div>
            <h2 className="op-h1">{L.tt}</h2>
            <p className="op-m">{L.sb}</p>
          </div>
          <nav className="op-row-wrap" aria-label={L.nv}>
            {([['cockpit', '/tools/profile/', L.tc], ['roadmap', '/tools/profile/roadmap/', L.tr], ['quiz', '/tools/profile/exams/', L.te]] as const).map(([k, path, lbl]) => (
              <a key={k} className="op-pill-secondary" aria-current={tab === k ? 'page' : undefined} href={href(path)}>{lbl}</a>
            ))}
          </nav>
        </div>
        <Notice>
          These are fixed educational practice questions, not a professional certification or a test of live-trading readiness. Scores and answers stay on this device. The practice pass threshold is 80%; complete every answer before submitting.
        </Notice>
        {op.mounted && op.storageError && <p role="alert" className="op-badge op-badge--fail">{op.storageError}</p>}
      </header>

      {tab === 'cockpit' && (
        <>
          <section className="op-hero-bento">
            <div className="op-card op-between">
              <div className="op-row-between">
                <span className="op-badge op-badge--neutral">{L[`t${op.operatorTierLevel}` as keyof MpStrings]}</span>
                {op.isZeroState && <span className="op-badge op-badge--warn">{L.zs}</span>}
              </div>
              <ReadinessGauge
                L={L}
                curriculumDone={op.completedChaptersCount}
                curriculumTotal={op.totalChapters}
                examsPassed={op.passedExamsCount}
                examsTotal={MASTERY_EXAMS.length}
                chartLabDone={op.telemetry.chartLab.masteredCount}
                chartLabTotal={op.telemetry.chartLab.totalCount}
              />
              {op.isZeroState && <p className="op-m">{L.zi}</p>}
              <div className="op-row-wrap">
                <a className="op-pill-primary" href={ctaHref}><span>{ctaLabel}</span>{AR}</a>
                {op.isZeroState && <a className="op-pill-secondary" href={href('/tools/profile/exams/foundations-mechanics/')}>{L.e1}</a>}
              </div>
            </div>

            <div className="op-stack">
              <section className="op-card">
                <div className="op-row-between">
                  <h3 className="op-h3">{L.sc}</h3>
                  <span className="op-xs-m op-num">{L.av}: <B c={op.averageExamScore !== null ? `${op.averageExamScore}%` : '—'} /></span>
                </div>
                <div className="op-sp2">
                  {op.examSummaries.map((item) => (
                    <a key={item.meta.id} href={href(item.route)} className="op-row-link">
                      <span className="op-s">{item.meta.title}</span>
                      {eb(item.attempt, item.passed, L.st)}
                    </a>
                  ))}
                </div>
              </section>

              <section className="op-card">
                <h3 className="op-h3">{L.xl}</h3>
                <div className="op-grid-3">
                  {crossLabs.map(([to, title, l1, v1, l2, v2]) => (
                    <a key={to} href={href(to)} className="op-card-tight op-plain-card-link op-sp1">
                      <span className="op-xs-m">{title}</span>
                      <span className="op-s op-num">{l1 ? `${l1}: ` : ''}<B c={v1} /></span>
                      <span className="op-xs-m op-num">{l2}: <B c={v2} /></span>
                    </a>
                  ))}
                </div>
              </section>
            </div>
          </section>

          <div className="op-body-bento">
            <section className="op-stack min-w-0">
              <div className="op-row-between">
                <h3 className="op-h2">{L.ph}</h3>
                <div className="op-chip-row" role="group" aria-label={L.ph}>
                  {([['all', L.al], ['in_progress', L.ip], ['completed', L.cm], ['not_started', L.ns], ['exam_ready', L.er]] as const).map(([k, lbl]) => (
                    <button key={k} type="button" className="op-chip" aria-pressed={partFilter === k} onClick={() => setPartFilter(k)}>
                      {partFilter === k && <span aria-hidden="true">✓</span>}
                      <span>{lbl}</span>
                      <span className="op-chip-cnt">(<B c={counts[k]} />)</span>
                    </button>
                  ))}
                </div>
              </div>

              {filteredParts.length === 0 ? (
                <div className="op-card op-row-between">
                  <p className="op-m">{L.nf}</p>
                  <button type="button" className="op-pill-secondary" onClick={() => setPartFilter('all')}>{L.sa}</button>
                </div>
              ) : (
                <div className="op-grid-2">
                  {filteredParts.map((part) => {
                    const nxt = part.nextUnfinishedChapter;
                    return (
                    <article className="op-card op-between" key={part.slug}>
                      <div className="op-sp2">
                        <div className="op-row-between">
                          <span className={`op-badge ${part.status === 'completed' ? 'op-badge--pass' : part.status === 'in_progress' ? 'op-badge--warn' : 'op-badge--neutral'}`}>
                            {part.status === 'completed' ? L.cm : part.status === 'in_progress' ? L.ip : L.ns}
                          </span>
                          {eb(part.examAttempt, part.examPassed, L.nt)}
                        </div>
                        <h4 className="op-h3">{part.part}</h4>
                        <p className="op-m op-num"><B c={`${part.completedCount}/${part.totalCount}`} /> {L.ld} (<B c={`${part.percent}%`} />)</p>
                        <div className="op-progress-track" role="progressbar" aria-label={part.part} aria-valuemin={0} aria-valuemax={part.totalCount} aria-valuenow={part.completedCount}>
                          <div className={`op-progress-fill ${part.status === 'completed' ? 'op-progress-fill--complete' : ''}`} style={{ width: `${part.completedCount > 0 ? Math.max(4, part.percent) : 0}%` }} />
                          {part.percent < 98 && <span className="op-progress-stop" aria-hidden="true" />}
                        </div>
                      </div>
                      <div className="op-sp2">
                        <a className="op-pill-secondary op-between" href={nxt ? href(`/learn/${nxt.slug}/`) : href(`/curriculum/${part.slug}/`)}>
                          <span className="op-trunc">{nxt ? `${L.cn}: ${nxt.title}` : L.rv}</span>
                          {AR}
                        </a>
                        <a className="op-link op-link-sm" href={href(part.mappedExam.route)}>
                          <span>{L.mx}: {part.mappedExam.exam.title}</span>
                          {AR}
                        </a>
                      </div>
                    </article>
                    );
                  })}
                </div>
              )}
            </section>

            <aside className="op-supporting-pane">
              <section className="op-card">
                <h3 className="op-h3">{L.dg}</h3>
                {diagnostics.length === 0 ? (
                  <p className="op-m">{L.dc}</p>
                ) : (
                  <div className="op-sp2">
                    {diagnostics.slice(0, 4).map((d) => (
                      <a key={d.id} href={href(d.route)} className="op-diag-link">
                        <p className="op-s">{d.title}</p>
                        <p className="op-xs-m">{d.detail}</p>
                      </a>
                    ))}
                  </div>
                )}
              </section>

              <section className="op-card">
                <h3 className="op-h3">{L.ts}</h3>
                <ol className="op-sp1">
                  {TIER_MINS.map((minPct, level) => (
                    <li key={level} className={`op-tier-row ${op.operatorTierLevel === level ? 'op-tier-row--current' : ''}`}>
                      <span className="op-flex-min">
                        <span aria-hidden="true" className={op.curriculumPercent >= minPct ? 'op-ok' : 'op-dim'}>✓</span>
                        <span className="op-trunc">{L[`t${level}` as keyof MpStrings]}</span>
                      </span>
                      <span className="op-num op-xs-m shrink-0"><B c={`${minPct}%+`} /></span>
                    </li>
                  ))}
                </ol>
              </section>

              <DataPortabilityPanel L={L} onDownload={op.downloadBackup} onCopy={op.copyBackup} onImport={op.importBackup} onResetAll={op.resetAllProgress} />
            </aside>
          </div>
        </>
      )}

      {tab === 'roadmap' && (
        <section className="op-stack">
          <div className="op-card">
            <h3 className="op-h2">{L.mT}</h3>
            <p className="op-m">{L.mL}</p>
          </div>
          {op.partSummaries.map((part, idx) => (
            <React.Fragment key={part.slug}>
              <article className="op-card">
                <div className="op-row-between">
                  <h4 className="op-h3">{part.part}</h4>
                  <span className="op-badge op-badge--neutral"><B c={`${part.completedCount}/${part.totalCount}`} /> {L.cw}</span>
                </div>
                <ol className="op-grid-2">
                  {part.chapters.map((ch, chIdx) => (
                    <li key={ch.id} className="op-row-link op-sm">
                      <a href={href(`/learn/${ch.slug}/`)} className="op-link op-trunc"><B c={`${chIdx + 1}.`} /> {ch.title}</a>
                      {op.completedSet.has(ch.id) && <span aria-label={L.cm} className="op-ok">✓</span>}
                    </li>
                  ))}
                </ol>
              </article>
              {idx % 2 === 1 && (
                <div className="op-card op-row-between">
                  <div>
                    <p className="op-xs-m">{L.ck}</p>
                    <p className="op-h3">{part.mappedExam.exam.title}</p>
                  </div>
                  <a className="op-pill-primary" href={href(part.mappedExam.route)}>
                    <span>{part.examAttempt?.submitted ? `${part.examAttempt.score.toFixed(0)}% · ${part.examPassed ? L.ps : L.rt}` : L.oc}</span>
                    {AR}
                  </a>
                </div>
              )}
            </React.Fragment>
          ))}
        </section>
      )}

      {tab === 'quiz' && (
        <>
          <section className="op-card">
            <nav aria-label={L.te} className="op-row-wrap">
              {op.examSummaries.map((ex, i) => (
                <a className="op-pill-secondary" key={ex.meta.slug} aria-current={examIdx === i ? 'page' : undefined} href={href(ex.route)}>
                  <span>{ex.meta.title}</span>
                  {ex.submitted && ex.score !== null && <span className="op-num op-xs"><B c={`${ex.score.toFixed(0)}%`} /> {ex.passed ? L.ps : L.rt}</span>}
                </a>
              ))}
            </nav>
            <div className="op-row-between">
              <div>
                <h2 className="op-h2">{quiz.title}</h2>
                <p className="op-m">{quiz.description}</p>
                <p className="op-sm op-num"><B c={quiz.questions.length} /> {L.fq} · <B c={answeredCount} /> {L.an}</p>
              </div>
              <button type="button" className="op-pill-secondary" disabled={!canReset} onClick={() => { setAnswers({}); setSubmitted(false); op.saveExamAttempt(quiz.id, {}, false, 0); setStatusMsg(L.aR); }}>
                {L.rA}
              </button>
            </div>
          </section>

          <form className="op-stack" onSubmit={(e) => {
            e.preventDefault();
            if (!allAnswered || submitted) { setStatusMsg(L.aA); return; }
            setSubmitted(true);
            op.saveExamAttempt(quiz.id, answers, true, score);
            setStatusMsg(`${L.pS}: ${score.toFixed(1)}%.`);
          }}>
            {quiz.questions.map((q, i) => {
              const sel = answers[q.id];
              return (
                <fieldset className="op-card" key={q.id} aria-disabled={submitted}>
                  <legend className="op-h3"><B c={`${i + 1}.`} /> {q.question}</legend>
                  <div className="op-sp2">
                    {q.options.map((opt, j) => {
                      const isSel = sel === j;
                      const stateCls = submitted ? (q.correctIndex === j ? 'op-option-card--correct' : isSel ? 'op-option-card--wrong' : '') : isSel ? 'op-option-card--selected' : '';
                      return (
                        <label key={j} className={`op-option-card ${stateCls}`}>
                          <input type="radio" name={q.id} value={j} checked={isSel} readOnly={submitted} onChange={() => {
                            if (submitted) return;
                            const next = { ...answers, [q.id]: j };
                            setAnswers(next);
                            op.saveExamAttempt(quiz.id, next, false, calcScore(next));
                          }} />
                          <span className="op-opt">{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                  {submitted && (
                    <div className="op-explain-box op-sp1">
                      <p className="op-s">{sel === q.correctIndex ? L.ok : L.no} {L.aL}: {q.options[q.correctIndex]}</p>
                      <p className="op-m">{q.explanation}</p>
                    </div>
                  )}
                </fieldset>
              );
            })}
            <div><button type="submit" className="op-pill-primary" disabled={submitted || !allAnswered || op.storageUnreadable}>{L.sE}</button></div>
          </form>

          {submitted && (
            <section className="op-card">
              <div className="op-row-between">
                <p className="op-h2 op-num">{L.pS}: <B c={`${score.toFixed(1)}%`} /> (<B c={`${correctCount}/${quiz.questions.length}`} />)</p>
                <span className={`op-badge ${score >= PASS_THRESHOLD ? 'op-badge--pass' : 'op-badge--fail'}`}>{L.th}: <B c={`${PASS_THRESHOLD}%`} /></span>
              </div>
              <p className="op-m">{score >= PASS_THRESHOLD ? L.pM : L.rM}</p>
            </section>
          )}
        </>
      )}

      <p role="status" aria-live="polite" className="sr-only">{statusMsg}</p>
    </div>
  );
};
