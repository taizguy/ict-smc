import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import {performanceBundlePlugin} from './scripts/performance-bundle-plugin';

const ROUTE_CSS_MAP: Record<string, string[]> = {
  'src/components/articles/ArticlesView.tsx': ['/src/styles/articles.css', '/src/styles/topic-learning.css'],
  'src/components/LearningFirstHome.tsx': ['/src/styles/home-playground.css'],
  'src/components/ReadingRoomLayout.tsx': ['/src/styles/reading-room.css'],
  'src/components/ReturnToSectionBanner.tsx': ['/src/styles/return-banner.css'],
  'src/components/CurriculumView.tsx': ['/src/styles/chapter-diagrams.css', '/src/styles/mentorships.css', '/src/styles/topic-learning.css'],
  'src/components/MentorshipsView.tsx': ['/src/styles/mentorships.css', '/src/styles/chapter-diagrams.css'],
  'src/components/CheatSheetPage.tsx': ['/src/styles/cheat-sheet.css', '/src/styles/visual-lab.css', '/src/styles/chapter-diagrams.css', '/src/styles/topic-learning.css', '/src/styles/lesson-semantics.css', '/src/styles/lab-desk.css', '/src/styles/guided-lab.css'],
  'src/components/masood/MasoodAcademyView.tsx': ['/src/styles/masood.css'],
  'src/components/TopicLinks.tsx': ['/src/styles/topic-learning.css'],
  'src/components/TopicLearningGuide.tsx': ['/src/styles/topic-learning.css'],
  'src/components/ChapterDiagram.tsx': ['/src/styles/chapter-diagrams.css'],
  'src/components/ChapterStory.tsx': ['/src/styles/chapter-stories.css', '/src/styles/fvg-story.css', '/src/styles/fvg-lesson.css'],
  'src/components/FvgStory.tsx': ['/src/styles/fvg-story.css', '/src/styles/fvg-lesson.css'],
  'src/components/market/ChartLabHubPage.tsx': ['/src/styles/workbench-hallmark/page.css', '/src/styles/chartlab-analysis.css', '/src/styles/visual-lab.css', '/src/styles/guided-market.css', '/src/styles/market-workspace.css', '/src/styles/lab-desk.css', '/src/styles/guided-lab.css', '/src/styles/lesson-semantics.css', '/src/styles/lab-hero.css'],
  'src/components/ChartLab.tsx': ['/src/styles/chartlab-analysis.css', '/src/styles/practice-loop.css', '/src/styles/visual-lab.css', '/src/styles/guided-market.css', '/src/styles/market-workspace.css', '/src/styles/lab-desk.css', '/src/styles/guided-lab.css'],
  'src/components/TradeSimulator.tsx': ['/src/styles/practice-loop.css', '/src/styles/visual-lab.css', '/src/styles/lab-desk.css', '/src/styles/guided-lab.css'],
  'src/components/BacktestLab.tsx': ['/src/styles/practice-loop.css', '/src/styles/visual-lab.css', '/src/styles/lab-desk.css', '/src/styles/guided-lab.css'],
  'src/components/InstitutionalToolsSuite.tsx': ['/src/styles/practice-loop.css', '/src/styles/visual-lab.css', '/src/styles/lab-desk.css', '/src/styles/guided-lab.css'],
  'src/components/MasterclassHub.tsx': ['/src/styles/masterclass-hub.css', '/src/styles/masterclass-journal.css'],
  'src/components/MasterclassWorkbench.tsx': ['/src/styles/masterclass-journal.css'],
  'src/components/MasterclassJournal.tsx': ['/src/styles/masterclass-journal.css'],
  'src/components/GlossaryHubView.tsx': ['/src/styles/glossary-reference.css'],
  'src/components/GlossaryReference.tsx': ['/src/styles/glossary-reference.css'],
  'src/components/practice/PracticeLoopPage.tsx': ['/src/styles/workbench-hallmark/page.css', '/src/styles/practice-loop.css', '/src/styles/visual-lab.css', '/src/styles/lab-desk.css', '/src/styles/guided-lab.css', '/src/styles/lesson-semantics.css', '/src/styles/lab-hero.css'],
  'src/components/TradingToolsOverview.tsx': ['/src/styles/study-workbench.css', '/src/styles/workbench-hallmark/page.css'],
  'src/components/CompareView.tsx': ['/src/styles/compare-matrix.css'],
  'src/components/KnowledgeGraph.tsx': ['/src/styles/knowledge-graph.css'],
  'src/components/TradingJournal.tsx': ['/src/styles/trading-journal.css', '/src/styles/practice-loop.css'],
  'src/components/MasteryDashboard.tsx': ['/src/styles/mastery-profile.css'],
  'src/components/TradingToolsWorkbench.tsx': ['/src/styles/study-workbench.css', '/src/styles/workbench-hallmark/page.css', '/src/styles/visual-lab.css', '/src/styles/chapter-diagrams.css', '/src/styles/lab-desk.css', '/src/styles/guided-lab.css', '/src/styles/guided-market.css', '/src/styles/market-workspace.css'],
  'src/components/ChapterRoom.tsx': [
    '/src/styles/chapter-learning.css',
    '/src/styles/curriculum-review.css',
    '/src/styles/lesson-semantics.css',
    '/src/styles/mentorships.css',
  ],
  'src/components/LegacyChapterVisual.tsx': ['/src/styles/legacy-visual.css'],
  'src/components/DeliveryLessonSupport.tsx': ['/src/styles/delivery-lesson.css'],
  'src/components/DeliveryLessonFigure.tsx': ['/src/styles/delivery-lesson.css'],
  'src/components/Mentorship2025Replay.tsx': ['/src/styles/mentorship2025.css'],
  'src/components/Mentorship2026Diagram.tsx': ['/src/styles/mentorship2026.css'],
  'src/components/Mentorship2026AlchemyContext.tsx': ['/src/styles/mentorship2026-alchemy.css'],
  'src/components/OrderMatchingContent.tsx': ['/src/styles/order-matching-lesson.css'],
  'src/components/DisplacementContent.tsx': ['/src/styles/displacement-lesson.css'],
  'src/components/CandlestickBasicsContent.tsx': ['/src/styles/candlestick-basics-lesson.css'],
  'src/components/FeedDifferencesContent.tsx': ['/src/styles/feed-differences-lesson.css'],
  'src/components/ChartSetupContent.tsx': ['/src/styles/chart-setup-lesson.css'],
  'src/components/ImbalanceRebalancingContent.tsx': ['/src/styles/imbalance-rebalancing-lesson.css'],
  'src/components/VolumeImbalanceContent.tsx': ['/src/styles/volume-imbalance-lesson.css'],
  'src/components/InverseFvgContent.tsx': ['/src/styles/inverse-fvg-lesson.css'],
  'src/components/PdArraysComparedContent.tsx': ['/src/styles/pd-arrays-compared-lesson.css'],
  'src/components/TradingSessionsContent.tsx': ['/src/styles/trading-sessions-lesson.css'],
  'src/components/KillZonesContent.tsx': ['/src/styles/kill-zones-lesson.css'],
  'src/components/AsianLondonContent.tsx': ['/src/styles/asian-london-lesson.css'],
  'src/components/NyLunchAfternoonContent.tsx': ['/src/styles/ny-lunch-afternoon-lesson.css'],
  'src/components/TopDownAnalysisContent.tsx': ['/src/styles/top-down-analysis-lesson.css'],
  'src/components/DailyBiasContent.tsx': ['/src/styles/daily-bias-lesson.css'],
  'src/components/TimeframeSelectionContent.tsx': ['/src/styles/timeframe-selection-lesson.css'],
  'src/components/IpdaLookbacksContent.tsx': ['/src/styles/ipda-lookbacks-lesson.css'],
  'src/components/ChainOfCustodyContent.tsx': ['/src/styles/chain-of-custody-lesson.css'],
  'src/components/SmtDivergenceContent.tsx': ['/src/styles/smt-divergence-lesson.css'],
  'src/components/StdDevProjectionsContent.tsx': ['/src/styles/std-dev-projections-lesson.css'],
  'src/components/MarketAlchemyContent.tsx': ['/src/styles/market-alchemy-lesson.css'],
  'src/components/MarketNarrativeContent.tsx': ['/src/styles/market-narrative-lesson.css'],
  'src/components/CotReportsContent.tsx': ['/src/styles/cot-reports-lesson.css'],
  'src/components/SilverLessonContent.tsx': ['/src/styles/silver-lesson.css', '/src/styles/liquidity-document.css'],
  'src/components/BreakDocumentContent.tsx': ['/src/styles/break-document.css', '/src/styles/liquidity-document.css'],
  'src/components/StructureDocumentContent.tsx': ['/src/styles/structure-document.css', '/src/styles/liquidity-document.css'],
  'src/components/SwingDocumentContent.tsx': ['/src/styles/swing-document.css', '/src/styles/liquidity-document.css'],
  'src/components/LiquidityDocumentContent.tsx': ['/src/styles/liquidity-document.css'],
  'src/components/OrderBookContent.tsx': ['/src/styles/order-book-document.css', '/src/styles/liquidity-document.css'],
  'src/components/MarketMakerContent.tsx': ['/src/styles/market-maker-document.css', '/src/styles/liquidity-document.css'],
  'src/components/Model2022Content.tsx': ['/src/styles/model-2022-document.css', '/src/styles/liquidity-document.css'],
  'src/components/OteContent.tsx': ['/src/styles/ote-document.css'],
  'src/components/HtfLiquidityContent.tsx': ['/src/styles/htf-liquidity-lesson.css'],
  'src/components/DolContent.tsx': ['/src/styles/dol-lesson.css'],
  'src/components/TurtleSoupContent.tsx': ['/src/styles/turtle-soup-lesson.css'],
  'src/components/LiquidityRunContent.tsx': ['/src/styles/liquidity-run-lesson.css'],
  'src/components/BslSslContent.tsx': ['/src/styles/bsl-ssl-lesson.css'],
  'src/components/EqhEqlContent.tsx': ['/src/styles/eqh-eql-lesson.css'],
  'src/components/SweepHuntContent.tsx': ['/src/styles/sweep-hunt-lesson.css'],
  'src/components/TrendRangeContent.tsx': ['/src/styles/trend-range-lesson.css'],
  'src/components/MssContent.tsx': ['/src/styles/mss-lesson.css'],
  'src/components/BosChochMssContent.tsx': ['/src/styles/bos-choch-mss-lesson.css'],
  'src/components/DealingRangeContent.tsx': ['/src/styles/dealing-range-lesson.css'],
  'src/components/RdrbContent.tsx': ['/src/styles/rdrb-document.css'],
  'src/components/PdArrayContent.tsx': ['/src/styles/pd-array-lesson.css'],
  'src/components/SuspensionReaperContent.tsx': ['/src/styles/suspension-reaper-lesson.css'],
  'src/components/BreakerBlockContent.tsx': ['/src/styles/breaker-block-lesson.css'],
  'src/components/OrderBlockLessonContent.tsx': ['/src/styles/order-block-lesson.css'],
  'src/components/VenomLessonContent.tsx': ['/src/styles/venom-model-lesson.css'],
  'src/components/BreadButterLessonContent.tsx': ['/src/styles/bread-butter-lesson.css'],
  'src/components/SickSisterLessonContent.tsx': ['/src/styles/sick-sister-lesson.css'],
  'src/components/MitigationDocumentContent.tsx': ['/src/styles/mitigation-document.css'],
  'src/components/PriceMovementContent.tsx': ['/src/styles/price-movement.css'],
  'src/components/FvgDocumentContent.tsx': ['/src/styles/fvg-document.css'],
  'src/components/InducementContent.tsx': ['/src/styles/inducement-lesson.css'],
  'src/components/OpeningRangeContent.tsx': ['/src/styles/opening-range-lesson.css'],
  'src/components/FirstPresentedFvgContent.tsx': ['/src/styles/first-presented-fvg-lesson.css'],
  'src/components/PremarketRangeContent.tsx': ['/src/styles/premarket-range-lesson.css'],
  'src/components/OpeningGapsContent.tsx': ['/src/styles/opening-gaps-lesson.css'],
  'src/components/WeeklyProfileContent.tsx': ['/src/styles/weekly-profile-lesson.css'],
  'src/components/WeeklyProfilesContent.tsx': ['/src/styles/weekly-profiles-lesson.css'],
  'src/components/DailyProfilesContent.tsx': ['/src/styles/daily-profiles-lesson.css'],
  'src/components/TimePriceGridsContent.tsx': ['/src/styles/time-price-grids-lesson.css'],
  'src/components/QuarterlyTheoryContent.tsx': ['/src/styles/quarterly-theory-lesson.css'],
  'src/components/IntradayMacrosContent.tsx': ['/src/styles/intraday-macros-lesson.css'],
  'src/components/IntermarketYieldsContent.tsx': ['/src/styles/intermarket-yields-lesson.css'],
  'src/components/CandleRangeTheoryContent.tsx': ['/src/styles/candle-range-theory-lesson.css'],
  'src/components/EntryModelAnatomyContent.tsx': ['/src/styles/entry-model-anatomy-lesson.css'],
  'src/components/JudasSwingContent.tsx': ['/src/styles/judas-swing-lesson.css'],
  'src/components/UnicornModelContent.tsx': ['/src/styles/unicorn-model-lesson.css'],
  'src/components/RiskManagementContent.tsx': ['/src/styles/risk-management-lesson.css'],
  'src/components/RiskRewardExpectancyContent.tsx': ['/src/styles/risk-reward-expectancy-lesson.css'],
  'src/components/StopPlacementContent.tsx': ['/src/styles/stop-placement-lesson.css'],
  'src/components/TradeManagementContent.tsx': ['/src/styles/trade-management-lesson.css'],
  'src/components/SmallAccountsContent.tsx': ['/src/styles/small-accounts-lesson.css'],
  'src/components/MarketConditionsContent.tsx': ['/src/styles/market-conditions-lesson.css'],
  'src/components/TradingPsychologyContent.tsx': ['/src/styles/trading-psychology-lesson.css'],
  'src/components/PatienceDisciplineContent.tsx': ['/src/styles/patience-discipline-lesson.css'],
  'src/components/TradingPlanContent.tsx': ['/src/styles/trading-plan-lesson.css'],
  'src/components/WeeklyPrepRoutineContent.tsx': ['/src/styles/weekly-prep-routine-lesson.css'],
  'src/components/TradeJournalingContent.tsx': ['/src/styles/trade-journaling-lesson.css'],
  'src/components/BacktestingStudyContent.tsx': ['/src/styles/backtesting-study-lesson.css'],
  'src/components/BeginnerStudyPlanContent.tsx': ['/src/styles/beginner-study-plan-lesson.css'],
  'src/components/GoldTradingContent.tsx': ['/src/styles/gold-trading-lesson.css'],
  'src/components/NqEsPlaybookContent.tsx': ['/src/styles/nq-es-playbook-lesson.css'],
  'src/components/ForexPairsStudyContent.tsx': ['/src/styles/forex-pairs-study-lesson.css'],
  'src/components/CryptoBtcApplicationContent.tsx': ['/src/styles/crypto-btc-application-lesson.css'],
  'src/components/MultiAssetAnalysisContent.tsx': ['/src/styles/multi-asset-analysis-lesson.css'],
  'src/components/EnigmaReaperContent.tsx': ['/src/styles/enigma-reaper-lesson.css'],
  'src/components/ObsidianModelContent.tsx': ['/src/styles/obsidian-model-lesson.css'],
  'src/components/IntradayScalpingContent.tsx': ['/src/styles/intraday-scalping-lesson.css'],
  'src/components/WeeklyRangeExpansionContent.tsx': ['/src/styles/weekly-range-expansion-lesson.css'],
  'src/components/SwingPositionCotContent.tsx': ['/src/styles/swing-position-cot-lesson.css'],
  'src/components/PrecisionOsokContent.tsx': ['/src/styles/precision-osok-lesson.css'],
  'src/components/NewsVolatilityContent.tsx': ['/src/styles/news-volatility-lesson.css'],
  'src/components/WeeklyOptionsContent.tsx': ['/src/styles/weekly-options-lesson.css'],
};

function routeCssPlugin() {
  return {
    name: 'learnsmc-route-css',
    enforce: 'pre' as const,
    transform(code: string, id: string) {
      const cleanId = id.split('?')[0].replace(/\\/g, '/');
      const match = Object.keys(ROUTE_CSS_MAP).find(suffix => cleanId.endsWith('/' + suffix) || cleanId === suffix);
      if (!match) return null;
      const imports = ROUTE_CSS_MAP[match].map(css => `import ${JSON.stringify(css)};`).join('\n');
      return { code: `${imports}\n${code}`, map: null };
    },
  };
}

function stripClientUrduJsonPlugin() {
  const stripPairs = (value: unknown): unknown =>
    Array.isArray(value)
      ? value.length === 2 && typeof value[0] === 'string' && typeof value[1] === 'string'
        ? [value[0], '']
        : value.map(stripPairs)
      : value && typeof value === 'object'
        ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, stripPairs(v)]))
        : value;
  return {
    name: 'learnsmc-strip-client-urdu-json',
    apply: 'build' as const,
    enforce: 'pre' as const,
    transform(code: string, id: string) {
      const cleanId = id.split('?')[0].replace(/\\/g, '/');
      if (cleanId.endsWith('/src/data/curriculumPhase1.ts') || cleanId.endsWith('/src/data/topicJourneys.ts')) {
        return {
          code: code.replace(/'[^']*[\u0600-\u06FF][^']*'/g, "''"),
          map: null,
        };
      }
      if (
        !cleanId.endsWith('/src/data/chapters/priceMovementLesson.json') &&
        !cleanId.endsWith('/src/data/curriculumPhase1.json')
      ) {
        return null;
      }
      return { code: JSON.stringify(stripPairs(JSON.parse(code))), map: null };
    },
  };
}

function legacyRedirectsPlugin() {
  const middleware = async (req: any, res: any, next: any) => {
    if (!req.url) return next();
    const urlObj = new URL(req.url, 'http://localhost:3000');
    const pathname = urlObj.pathname;
    const chapterParam = urlObj.searchParams.get('chapter');

    if (pathname === '/workbench' || pathname === '/workbench/') {
      res.writeHead(301, { Location: '/tools/' });
      res.end();
      return;
    }

    if (pathname === '/ur/workbench' || pathname === '/ur/workbench/') {
      res.writeHead(301, { Location: '/ur/tools/' });
      res.end();
      return;
    }

    if (pathname === '/learn' || pathname === '/learn/') {
      res.writeHead(301, { Location: '/curriculum/' });
      res.end();
      return;
    }

    if (pathname === '/ur/learn' || pathname === '/ur/learn/') {
      res.writeHead(301, { Location: '/ur/curriculum/' });
      res.end();
      return;
    }

    const previewAliases: Record<string, string> = {
      '/tools/concepts': '/tools/glossary/',
      '/tools/concepts/': '/tools/glossary/',
      '/masood/lectures': '/masood/',
      '/masood/lectures/': '/masood/',
      '/masood/bias_calc': '/masood/bias-calculator/',
      '/masood/bias_calc/': '/masood/bias-calculator/',
      '/masood/rules': '/masood/golden-rules/',
      '/masood/rules/': '/masood/golden-rules/',
    };
    if (previewAliases[pathname]) {
      res.writeHead(301, { Location: previewAliases[pathname] });
      res.end();
      return;
    }

    if (chapterParam) {
      const { textbookChapters } = await import('./src/data/chaptersData.ts');
      const matched = textbookChapters.find((c: any) => String(c.id) === chapterParam || c.slug === chapterParam);
      const target = matched ? `/learn/${matched.slug}/` : '/curriculum/';
      res.writeHead(301, { Location: target });
      res.end();
      return;
    }

    if (pathname === '/api/mentor' || pathname === '/api/mentor/') {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end('{"fallback":true,"reason":"static_only"}');
      return;
    }

    const chapterMatch = pathname.match(/^\/chapter[-/](\d+)/i);
    if (chapterMatch) {
      const cid = parseInt(chapterMatch[1], 10);
      const { textbookChapters } = await import('./src/data/chaptersData.ts');
      const matched = textbookChapters.find((c: any) => c.id === cid);
      const target = matched ? `/learn/${matched.slug}/` : '/curriculum/';
      res.writeHead(301, { Location: target });
      res.end();
      return;
    }

    if (pathname === '/chapter' || pathname === '/chapter/') {
      res.writeHead(301, { Location: '/curriculum/' });
      res.end();
      return;
    }

    next();
  };

  const mentorFallbackMiddleware = (req: any, res: any, next: any) => {
    if (req.url && /^\/api\/mentor\/?(?:\?|$)/.test(req.url)) {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end('{"fallback":true,"reason":"static_only"}');
      return;
    }
    next();
  };

  return {
    name: 'learnsmc-legacy-redirects',
    configureServer(server: any) {
      server.middlewares.stack.unshift({ route: '', handle: mentorFallbackMiddleware });
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server: any) {
      server.middlewares.stack.unshift({ route: '', handle: mentorFallbackMiddleware });
      server.middlewares.use(middleware);
    }
  };
}

export default defineConfig(() => {
  return {
    plugins: [stripClientUrduJsonPlugin(), routeCssPlugin(), react({ jsxImportSource: '@learnsmc/i18n' }), tailwindcss(), legacyRedirectsPlugin(), performanceBundlePlugin()],
    resolve: {
      alias: {
        '@learnsmc/i18n': path.resolve(__dirname, 'src/i18n'),
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      target: 'esnext',
      cssCodeSplit: true,
      sourcemap: false,
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          manualChunks(id) {
            const cleanId = id.replace(/\\/g, '/');
            if (/node_modules[\\/]lucide-react[\\/]/.test(id)) return 'icons-vendor';
            if (/node_modules[\\/](?:lightweight-charts|fancy-canvas)[\\/]/.test(id)) return 'chart-vendor';
            if (/node_modules[\\/]three[\\/]/.test(id)) return 'three-vendor';
            if (/node_modules[\\/](?:motion|motion-dom|motion-utils|framer-motion)[\\/]/.test(id)) return 'motion-vendor';
            if (/node_modules[\\/]react|react-dom|scheduler/.test(id) && /node_modules[\\/](?:react|react-dom|scheduler)[\\/]/.test(id)) return 'react-vendor';
            if (cleanId.includes('src/data/masood')) {
              return 'data-masood';
            }
            if (cleanId.endsWith('/src/data/conceptsData.ts')) {
              return 'data-concepts';
            }
            if (cleanId.endsWith('/src/utils/curriculumMigration.ts') || cleanId.endsWith('/src/data/curriculumRedirects.json')) {
              return 'curriculum-migration';
            }
            if (cleanId.endsWith('/src/data/curriculumPhase1.ts') || cleanId.endsWith('/src/data/curriculumPhase1.json')) {
              return 'curriculum-phase1';
            }
            if (cleanId.endsWith('/src/data/catalog.generated.ts')) {
              return 'catalog-generated';
            }
          },
        },
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      strictPort: true,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify - file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
