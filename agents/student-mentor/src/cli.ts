import crypto from 'node:crypto';
import { launchBrowserSession } from './browser.ts';
import {
  atomicWriteJson,
  createInitialCheckpoint,
  loadCheckpoint,
  saveCheckpoint,
} from './checkpoint.ts';
import {
  compileMentorBrain,
  loadExistingShardHashes,
  resolvePublicBrainDir,
} from './compiler.ts';
import { parseAgentConfig, preflightGeminiApi } from './config.ts';
import { CorpusStore } from './corpusStore.ts';
import { runBacktestLabPhase } from './phases/backtestLab.ts';
import { runCapstonePhase, type CapstonePhaseResult } from './phases/capstone.ts';
import { runChartLabPhase } from './phases/chartLab.ts';
import {
  EXPECTED_CURRICULUM_CHAPTER_COUNT,
  runCurriculumPhase,
} from './phases/curriculum.ts';
import { runDeliverySuitePhase } from './phases/deliverySuite.ts';
import { runExamsAndMasteryPhase, type FinalMasteryAudit } from './phases/exams.ts';
import { runKnowledgeGraphPhase } from './phases/knowledgeGraph.ts';
import { runMentorUiPhase, type MentorUiPhaseResult } from './phases/mentorUi.ts';
import { runReferencePagesPhase } from './phases/referencePages.ts';
import { runTradingJournalPhase } from './phases/tradingJournal.ts';
import {
  runVisualInspectorPhase,
  type VisualInspectorPhaseResult,
} from './phases/visualInspector.ts';
import { writeRunReports } from './reporter.ts';
import type { BrainIndex, BrainShard, ExamRunSummary, LabRunSummary } from './types.ts';

async function main(): Promise<void> {
  const config = parseAgentConfig();
  if (config.mode === 'gemini') {
    await preflightGeminiApi();
  }

  const existingCheckpoint = config.resume
    ? await loadCheckpoint(config.checkpointPath)
    : null;
  const checkpoint = existingCheckpoint ?? createInitialCheckpoint(config);
  await saveCheckpoint(config.checkpointPath, checkpoint);

  const corpus = await CorpusStore.load(config.visitedCorpusPath, config.runId);
  const publicBrainDir = resolvePublicBrainDir(config.agentRoot);
  const existingShardHashes = config.incremental
    ? await loadExistingShardHashes(publicBrainDir)
    : undefined;

  const session = await launchBrowserSession(config);
  let allShards: BrainShard[] = [];
  let totalChapters = EXPECTED_CURRICULUM_CHAPTER_COUNT;
  let visualResult: VisualInspectorPhaseResult | undefined;
  const labSummaries: LabRunSummary[] = [];
  let examSummaries: ExamRunSummary[] = [];
  let finalMastery: FinalMasteryAudit | undefined;
  let capstoneResult: CapstonePhaseResult | undefined;
  let mentorUiResult: MentorUiPhaseResult | undefined;
  let brainIndex: BrainIndex | undefined;

  const shouldRun = (scope: typeof config.only) => config.only === 'all' || config.only === scope;

  const runSafeLab = async (label: string, route: string, fn: () => Promise<LabRunSummary>) => {
    try {
      const summary = await fn();
      labSummaries.push(summary);
    } catch (err) {
      const shot = await session.captureFailureScreenshot(`lab-error-${label}`).catch(() => undefined);
      session.findings.push({
        id: crypto.randomUUID(),
        severity: 'critical',
        category: 'ui_bug',
        route,
        message: `${label} phase failed: ${(err as Error).message}`,
        details: { stack: (err as Error).stack },
        ...(shot ? { screenshotPath: shot } : {}),
        timestamp: new Date().toISOString(),
      });
    }
  };

  try {
    if (shouldRun('curriculum')) {
      const curriculumResult = await runCurriculumPhase({
        session,
        config,
        checkpoint,
        corpus,
        existingShardHashes,
      });
      totalChapters = curriculumResult.discoveredCount || EXPECTED_CURRICULUM_CHAPTER_COUNT;
      allShards.push(...curriculumResult.shards);
    }

    if (shouldRun('reference')) {
      const refResult = await runReferencePagesPhase({
        session,
        config,
        checkpoint,
        corpus,
        existingShardHashes,
      });
      allShards.push(...refResult.shards);
    }

    if (shouldRun('visuals')) {
      visualResult = await runVisualInspectorPhase({
        session,
        config,
        checkpoint,
        corpus,
        shards: allShards.length > 0 ? allShards : undefined,
        brainDir: publicBrainDir,
      });
      if (visualResult.enrichedShards.length > 0) {
        allShards = visualResult.enrichedShards;
      }
    }

    if (shouldRun('kg')) {
      await runSafeLab('knowledge-graph', '/tools/knowledge-graph/', () =>
        runKnowledgeGraphPhase({ session, config, checkpoint, corpus }),
      );
    }

    if (shouldRun('delivery')) {
      await runSafeLab('delivery-suite', '/tools/delivery-suite/', () =>
        runDeliverySuitePhase({ session, config, checkpoint }),
      );
    }

    if (shouldRun('chartlab')) {
      await runSafeLab('chartlab', '/tools/chartlab/', () =>
        runChartLabPhase({ session, config, checkpoint }),
      );
    }

    if (shouldRun('backtest')) {
      await runSafeLab('backtest', '/tools/backtest/', () =>
        runBacktestLabPhase({ session, config, checkpoint }),
      );
    }

    if (shouldRun('journal')) {
      await runSafeLab('journal', '/tools/journal/', () =>
        runTradingJournalPhase({ session, config, checkpoint }),
      );
    }

    if (shouldRun('exams')) {
      try {
        const examRes = await runExamsAndMasteryPhase({
          session,
          config,
          checkpoint,
          corpus,
        });
        examSummaries = examRes.examSummaries;
        finalMastery = examRes.finalMastery;
      } catch (err) {
        const shot = await session.captureFailureScreenshot('exams-phase-error').catch(() => undefined);
        session.findings.push({
          id: crypto.randomUUID(),
          severity: 'critical',
          category: 'ui_bug',
          route: '/tools/profile/exams/',
          message: `Exams & Mastery Profile phase failed: ${(err as Error).message}`,
          details: { stack: (err as Error).stack },
          ...(shot ? { screenshotPath: shot } : {}),
          timestamp: new Date().toISOString(),
        });
      }
    }

    if (allShards.length > 0) {
      const masteredChapters =
        finalMastery?.curriculumDone ?? checkpoint.masterySnapshots.at(-1)?.readCount ?? 0;
      const compiled = await compileMentorBrain({
        shards: allShards,
        config,
        totalChapters,
        masteredChapters,
        outputDir: publicBrainDir,
      });
      brainIndex = compiled.index;
    }

    if (config.only === 'capstone' || (config.only === 'all' && config.withCapstone)) {
      try {
        capstoneResult = await runCapstonePhase({
          session,
          config,
          checkpoint,
          corpus,
        });
      } catch (err) {
        const shot = await session.captureFailureScreenshot('capstone-phase-error').catch(() => undefined);
        session.findings.push({
          id: crypto.randomUUID(),
          severity: 'critical',
          category: 'ui_bug',
          route: '/tools/journal/',
          message: `Capstone phase failed: ${(err as Error).message}`,
          details: { stack: (err as Error).stack },
          ...(shot ? { screenshotPath: shot } : {}),
          timestamp: new Date().toISOString(),
        });
      }
    }

    if (shouldRun('mentor')) {
      try {
        mentorUiResult = await runMentorUiPhase({
          session,
          config,
          checkpoint,
        });
      } catch (err) {
        const shot = await session.captureFailureScreenshot('mentor-phase-error').catch(() => undefined);
        session.findings.push({
          id: crypto.randomUUID(),
          severity: 'critical',
          category: 'ui_bug',
          route: '/learn/what-actually-moves-price/',
          message: `Mentor UI phase failed: ${(err as Error).message}`,
          details: { stack: (err as Error).stack },
          ...(shot ? { screenshotPath: shot } : {}),
          timestamp: new Date().toISOString(),
        });
      }
    }

    await corpus.save(config.visitedCorpusPath);
    await session.persistState();
  } finally {
    await session.close();
  }

  await atomicWriteJson(config.findingsPath, session.findings);
  const { reportJsonPath, reportMdPath } = await writeRunReports({
    config,
    checkpoint,
    findings: session.findings,
    shards: allShards,
    brainIndex,
    wave2: {
      visualResult,
      labSummaries,
      examSummaries,
      finalMastery,
    },
    ...(capstoneResult ? { wave3: { capstoneResult } } : {}),
  });

  const criticalCount = session.findings.filter((f) => f.severity === 'critical').length;
  console.log(
    JSON.stringify(
      {
        runId: config.runId,
        only: config.only,
        completedRoutes: checkpoint.completedRoutes.length,
        failedRoutes: checkpoint.failedRoutes.length,
        shardsCompiled: allShards.length,
        brainHash: brainIndex?.brainHash ?? null,
        visualsInspected: visualResult?.inspectedCount ?? 0,
        labsCompleted: labSummaries.length,
        examsAttempted: examSummaries.length,
        finalMasteryPercent: finalMastery?.displayedOverallPercent ?? null,
        ...(capstoneResult
          ? {
              capstoneChallenges: capstoneResult.summaries.length,
              capstoneJournalVerified: capstoneResult.journalImportVerified,
              capstoneSummaryMdPath: capstoneResult.exportResult.summaryMdPath,
            }
          : {}),
        ...(mentorUiResult ? { mentorUiResult } : {}),
        findings: session.findings.length,
        criticalFindings: criticalCount,
        reportMdPath,
        reportJsonPath,
      },
      null,
      2,
    ),
  );

  if (config.failOnCritical && criticalCount > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[student-mentor] Fatal error:', err);
  process.exitCode = 1;
});
