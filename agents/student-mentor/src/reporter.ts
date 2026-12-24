import fs from 'node:fs/promises';
import path from 'node:path';
import { atomicWriteJson } from './checkpoint.ts';
import type { CapstonePhaseResult } from './phases/capstone.ts';
import type { FinalMasteryAudit } from './phases/exams.ts';
import type { VisualInspectorPhaseResult } from './phases/visualInspector.ts';
import type {
  AgentConfig,
  AuditCategory,
  AuditFinding,
  AuditSeverity,
  BrainIndex,
  BrainShard,
  CapstoneRunSummary,
  ExamRunSummary,
  LabRunSummary,
  RunCheckpoint,
} from './types.ts';

const ALL_CATEGORIES: AuditCategory[] = [
  'ui_bug',
  'console_error',
  'network_error',
  'state_sync',
  'curriculum_gap',
  'citation_leak',
  'layout_overflow',
  'tofu_glyph',
];

export interface Wave2ReportPayload {
  visualResult?: VisualInspectorPhaseResult;
  labSummaries?: LabRunSummary[];
  examSummaries?: ExamRunSummary[];
  finalMastery?: FinalMasteryAudit;
}

export interface Wave3ReportPayload {
  capstoneResult?: CapstonePhaseResult;
}

export interface RunReportData {
  runId: string;
  targetUrl: string;
  mode: AgentConfig['mode'];
  locale: AgentConfig['locale'];
  generatedAt: string;
  summary: {
    completedRoutes: number;
    failedRoutes: number;
    shardsCompiled: number;
    totalFindings: number;
    findingsBySeverity: Record<AuditSeverity, number>;
    visualInventory: {
      total: number;
      byType: Record<'svg' | 'canvas' | 'img' | 'interactive', number>;
      withStepControls: number;
    };
  };
  checkpoint: RunCheckpoint;
  wave2?: {
    visualsInspected: number;
    visualsSkipped: number;
    visualsFailed: number;
    stepControlsVerified: number;
    labSummaries: LabRunSummary[];
    examSummaries: ExamRunSummary[];
    finalMastery?: FinalMasteryAudit;
  };
  wave3?: {
    brainHash: string;
    startDate: string;
    endDate: string;
    tradingDays: number;
    journalImportVerified: boolean;
    importedTradeCount: number;
    summaryMdPath: string;
    summaryJsonPath: string;
    challenges: CapstoneRunSummary[];
  };
  findingsByCategory: Record<AuditCategory, AuditFinding[]>;
  findings: AuditFinding[];
  brainIndex?: BrainIndex;
}

export async function writeRunReports(params: {
  config: AgentConfig;
  checkpoint: RunCheckpoint;
  findings: AuditFinding[];
  shards: BrainShard[];
  brainIndex?: BrainIndex;
  wave2?: Wave2ReportPayload;
  wave3?: Wave3ReportPayload;
}): Promise<{ reportJsonPath: string; reportMdPath: string }> {
  const { config, checkpoint, findings, shards, brainIndex, wave2, wave3 } = params;
  const generatedAt = new Date().toISOString();

  const findingsBySeverity: Record<AuditSeverity, number> = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  const findingsByCategory: Record<AuditCategory, AuditFinding[]> = {
    ui_bug: [],
    console_error: [],
    network_error: [],
    state_sync: [],
    curriculum_gap: [],
    citation_leak: [],
    layout_overflow: [],
    tofu_glyph: [],
  };

  for (const f of findings) {
    findingsBySeverity[f.severity]++;
    findingsByCategory[f.category].push(f);
  }

  const byType: Record<'svg' | 'canvas' | 'img' | 'interactive', number> = {
    svg: 0,
    canvas: 0,
    img: 0,
    interactive: 0,
  };
  let totalVisuals = 0;
  let withStepControls = 0;
  for (const shard of shards) {
    for (const vis of shard.visuals) {
      totalVisuals++;
      byType[vis.type]++;
      if (vis.hasStepControls) withStepControls++;
    }
  }

  const stepControlsVerified =
    wave2?.visualResult?.results.filter((r) => r.updatedBetweenSteps).length ?? 0;

  const reportData: RunReportData = {
    runId: config.runId,
    targetUrl: config.targetUrl,
    mode: config.mode,
    locale: config.locale,
    generatedAt,
    summary: {
      completedRoutes: checkpoint.completedRoutes.length,
      failedRoutes: checkpoint.failedRoutes.length,
      shardsCompiled: shards.length,
      totalFindings: findings.length,
      findingsBySeverity,
      visualInventory: {
        total: totalVisuals,
        byType,
        withStepControls,
      },
    },
    checkpoint,
    ...(wave2
      ? {
          wave2: {
            visualsInspected: wave2.visualResult?.inspectedCount ?? 0,
            visualsSkipped: wave2.visualResult?.skippedCount ?? 0,
            visualsFailed: wave2.visualResult?.failedCount ?? 0,
            stepControlsVerified,
            labSummaries: wave2.labSummaries ?? [],
            examSummaries: wave2.examSummaries ?? [],
            ...(wave2.finalMastery ? { finalMastery: wave2.finalMastery } : {}),
          },
        }
      : {}),
    ...(wave3?.capstoneResult
      ? {
          wave3: {
            brainHash: wave3.capstoneResult.brainHash,
            startDate: wave3.capstoneResult.startDate,
            endDate: wave3.capstoneResult.endDate,
            tradingDays: wave3.capstoneResult.tradingDays,
            journalImportVerified: wave3.capstoneResult.journalImportVerified,
            importedTradeCount: wave3.capstoneResult.importedTradeCount,
            summaryMdPath: wave3.capstoneResult.exportResult.summaryMdPath,
            summaryJsonPath: wave3.capstoneResult.exportResult.summaryJsonPath,
            challenges: wave3.capstoneResult.summaries,
          },
        }
      : {}),
    findingsByCategory,
    findings,
    ...(brainIndex ? { brainIndex } : {}),
  };

  const reportJsonPath = path.join(config.runDir, 'report.json');
  const reportMdPath = path.join(config.runDir, 'report.md');

  await atomicWriteJson(reportJsonPath, reportData);

  const lines: string[] = [
    `# Student-Mentor Run Audit Report (${config.runId})`,
    '',
    `- **Target:** \`${config.targetUrl}\``,
    `- **Mode:** \`${config.mode}\` | **Scope:** \`${config.only}\` | **Locale:** \`${config.locale}\``,
    `- **Generated At:** ${generatedAt}`,
    `- **Completed Routes:** ${checkpoint.completedRoutes.length} | **Failed Routes:** ${checkpoint.failedRoutes.length}`,
    `- **Compiled Shards:** ${shards.length}${brainIndex ? ` | **Brain Hash:** \`${brainIndex.brainHash.slice(0, 16)}...\`` : ''}`,
    `- **Findings:** ${findings.length} (critical: ${findingsBySeverity.critical}, high: ${findingsBySeverity.high}, medium: ${findingsBySeverity.medium}, low: ${findingsBySeverity.low})`,
    '',
    '## Wave 2 Visual & Animation Inspection Summary',
    '',
    `- **Total Visuals Inventoried:** ${totalVisuals} (svg=${byType.svg}, interactive=${byType.interactive}, canvas=${byType.canvas}, img=${byType.img}; withStepControls=${withStepControls})`,
    `- **Visuals Inspected (Wave 2):** ${wave2?.visualResult?.inspectedCount ?? 0} | **Skipped:** ${wave2?.visualResult?.skippedCount ?? 0} | **Failed/Collapsed:** ${wave2?.visualResult?.failedCount ?? 0}`,
    `- **Interactive Step-Controls Verified:** ${stepControlsVerified}`,
    '',
    '## Flagship Labs Scoreboard',
    '',
    '| Lab | Route | Passed | Key Metrics |',
    '| --- | --- | --- | --- |',
  ];

  const labs = wave2?.labSummaries ?? [];
  if (labs.length === 0) {
    lines.push('| _None run_ | - | - | - |');
  } else {
    for (const lab of labs) {
      const metricSummary = Object.entries(lab.metrics)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ');
      lines.push(
        `| \`${lab.labId}\` | \`${lab.route}\` | ${lab.passed ? 'PASS' : 'FAIL'} | ${metricSummary} |`,
      );
    }
  }

  lines.push(
    '',
    '## Mastery Profile 5-Exam Gauntlet Scoreboard',
    '',
    '| Exam | Score | Passed | Correct / Total | Cited Answers |',
    '| --- | ---: | --- | ---: | ---: |',
  );

  const exams = wave2?.examSummaries ?? [];
  if (exams.length === 0) {
    lines.push('| _None run_ | - | - | - | - |');
  } else {
    for (const ex of exams) {
      const citedCount = ex.attempts?.filter((a) => (a.citedRoutes?.length ?? 0) > 0).length ?? 0;
      lines.push(
        `| \`${ex.examSlug}\` | ${ex.score.toFixed(1)}% | ${ex.passed ? 'PASS' : 'FAIL'} | ${ex.correctCount}/${ex.totalQuestions} | ${citedCount} |`,
      );
    }
  }

  if (wave2?.finalMastery) {
    const fm = wave2.finalMastery;
    lines.push(
      '',
      `- **Final Mastery Profile:** displayed=${fm.displayedOverallPercent ?? 'n/a'}% | expected=${fm.expectedOverallPercent}% | 100% Achieved=${fm.achieved100Pct ? 'YES' : 'NO'}`,
      `- **Breakdown:** Chapters ${fm.curriculumDone}/${fm.curriculumTotal} · Exams ${fm.examsPassed}/${fm.examsTotal} · Chart Lab ${fm.chartLabDone}/${fm.chartLabTotal}`,
    );
    if (fm.blockers.length > 0) {
      lines.push(`- **100% Blockers:** ${fm.blockers.join('; ')}`);
    }
  }

  if (wave3?.capstoneResult) {
    const cap = wave3.capstoneResult;
    lines.push(
      '',
      '## Capstone 5-Prop-Firm Challenge Scoreboard',
      '',
      `- **Frozen Brain Hash:** \`${cap.brainHash}\``,
      `- **Locked Window:** \`${cap.startDate}\` → \`${cap.endDate}\` (${cap.tradingDays} valid NY weekday sessions)`,
      `- **Live \`/tools/journal/\` Import Verified:** ${cap.journalImportVerified ? 'YES' : 'NO'} (${cap.importedTradeCount} trades imported)`,
      `- **Full Capstone Report:** \`${cap.exportResult.summaryMdPath}\``,
      '',
      '| Challenge | Status | Phase | Net USD | Trades | Skipped | Win Rate | Best Day % | Remaining DD | Breach Reason |',
      '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |',
    );
    for (const c of cap.summaries) {
      lines.push(
        `| ${c.firm} | **${c.status}** | P${c.phaseReached} | $${c.netPnlUsd.toFixed(2)} | ${c.totalTrades} | ${c.skippedSetups} | ${c.winRatePct.toFixed(1)}% | ${c.bestDaySharePct.toFixed(1)}% | $${c.remainingDrawdownUsd.toFixed(2)} | ${c.breachReason ?? '—'} |`,
      );
    }
  }

  lines.push(
    '',
    '## Mastery Profile Progression',
    '',
    '| After Route | Read Count | Profile % | Timestamp |',
    '| --- | ---: | ---: | --- |',
  );

  if (checkpoint.masterySnapshots.length === 0) {
    lines.push('| _None recorded_ | - | - | - |');
  } else {
    for (const snap of checkpoint.masterySnapshots) {
      lines.push(
        `| \`${snap.afterRoute}\` | ${snap.readCount} | ${snap.profilePercent ?? 'n/a'} | ${snap.timestamp} |`,
      );
    }
  }

  lines.push('', '## Findings by Category', '');
  for (const cat of ALL_CATEGORIES) {
    const items = findingsByCategory[cat];
    lines.push(`### \`${cat}\` (${items.length})`);
    if (items.length === 0) {
      lines.push('- None');
    } else {
      for (const item of items) {
        const shot = item.screenshotPath ? ` (screenshot: \`${item.screenshotPath}\`)` : '';
        lines.push(`- **[${item.severity.toUpperCase()}]** \`${item.route}\` — ${item.message}${shot}`);
      }
    }
    lines.push('');
  }

  await fs.mkdir(config.runDir, { recursive: true });
  await fs.writeFile(reportMdPath, `${lines.join('\n')}\n`, 'utf8');

  return { reportJsonPath, reportMdPath };
}
