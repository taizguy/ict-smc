import { withoutLocale } from './locale';
import type { TranslationCatalog } from './translate';
import fallbackParts from './runtime/chapter-fallback-parts.json';
const lessonCatalogs = import.meta.glob<{default:TranslationCatalog}>('./runtime/lessons/*.json');
const articleCatalogs = import.meta.glob<{default:TranslationCatalog}>('./runtime/articles/*.json');
const masoodCatalogs = import.meta.glob<{default:TranslationCatalog}>('./runtime/masood/*.json');
const glossaryCatalogs = import.meta.glob<{default:TranslationCatalog}>('./runtime/glossary/*.json');

export async function loadUrduCatalog(pathname: string): Promise<TranslationCatalog> {
  const path = withoutLocale(pathname).replace(/\/?$/, '/');
  const shared = await import('./runtime/shared.json');
  if (path === '/curriculum/' || path.startsWith('/curriculum/')) {
    const dir = await import('./runtime/curriculum-directory.json');
    return { ...shared.default, ...dir.default };
  }
  const slug=path.match(/^\/learn\/([^/]+)\/$/)?.[1];
  const loadLesson=slug&&lessonCatalogs[`./runtime/lessons/${slug}.json`];
  if(loadLesson) {
    const [common,lesson]=await Promise.all([import('./runtime/chapter-common.json'),loadLesson()]);
    const overrides=slug==='silver-bullet-model'?(await import('./runtime/silver-lesson-overrides.json')).default:slug==='break-of-structure-bos-trend-continuation'?(await import('./runtime/break-of-structure-bos-trend-continuation-overrides.json')).default:slug==='change-of-character-choch-the-first-warning'?(await import('./runtime/change-of-character-choch-the-first-warning-overrides.json')).default:slug==='internal-vs-external-structure'?(await import('./runtime/structure-overrides.json')).default:slug==='what-is-a-swing-the-atom-of-structure'?(await import('./runtime/swing-overrides.json')).default:slug==='mitigation-and-rejection-blocks'?(await import('./runtime/mitigation-overrides.json')).default:slug==='liquidity-the-most-misunderstood-word-in-trading'?(await import('./runtime/liquidity-overrides.json')).default:slug==='the-order-book-in-depth'?(await import('./runtime/order-book-overrides.json')).default:slug==='ict-charter-models-6-and-7-universal-models'?(await import('./runtime/market-maker-overrides.json')).default:slug==='ict-charter-model-13-2022-youtube-model'?(await import('./runtime/model-2022-overrides.json')).default:slug==='optimal-trade-entry-ote'?(await import('./runtime/ote-overrides.json')).default:slug==='htf-liquidity-maps'?(await import('./runtime/htf-liquidity-overrides.json')).default:slug==='draw-on-liquidity'?(await import('./runtime/draw-on-liquidity-overrides.json')).default:slug==='ict-liquidity-turtle-soup-rejection-blocks'?(await import('./runtime/turtle-soup-overrides.json')).default:slug==='liquidity-engineering-and-liquidity-runs'?(await import('./runtime/liquidity-run-overrides.json')).default:slug==='buyside-sellside-liquidity'?(await import('./runtime/bsl-ssl-overrides.json')).default:slug==='equal-highs-equal-lows'?(await import('./runtime/eqh-eql-overrides.json')).default:slug==='liquidity-sweep-vs-stop-hunt'?(await import('./runtime/sweep-hunt-overrides.json')).default:slug==='trend-range-transition'?(await import('./runtime/trend-range-overrides.json')).default:slug==='market-structure-shift-mss-verified-directional-shift'?(await import('./runtime/mss-overrides.json')).default:slug==='bos-vs-choch-vs-mss'?(await import('./runtime/bos-choch-mss-overrides.json')).default:slug==='dealing-range-marking'?(await import('./runtime/dealing-range-overrides.json')).default:slug==='rdrb-balanced-price-range-and-enigma-fvg'?(await import('./runtime/rdrb-overrides.json')).default:slug==='ict-pd-array-selection-price-delivery-continuum'?(await import('./runtime/pd-array-overrides.json')).default:slug==='reaper-ifvg-and-suspension-block-advancements'?(await import('./runtime/suspension-reaper-overrides.json')).default:slug==='breaker-blocks-trading-failed-order-blocks'?(await import('./runtime/breaker-block-overrides.json')).default:slug==='order-blocks-ob-and-mitigation'?(await import('./runtime/order-block-overrides.json')).default:slug==='the-ict-venom-model-five-stage-delivery'?(await import('./runtime/venom-model-overrides.json')).default:slug==='core-content-month-9-consolidations-and-bread-and-butter'?(await import('./runtime/bread-butter-overrides.json')).default:slug==='sick-sister-strategy-and-double-purge-framework'?(await import('./runtime/sick-sister-overrides.json')).default:slug==='imbalance-and-rebalancing'?(await import('./runtime/imbalance-rebalancing-overrides.json')).default:slug==='volume-imbalance-liquidity-void'?(await import('./runtime/volume-imbalance-overrides.json')).default:slug==='inverse-fair-value-gaps-ifvg-role-reversal-imbalances'?(await import('./runtime/inverse-fvg-overrides.json')).default:slug==='pd-arrays-compared'?(await import('./runtime/pd-arrays-compared-overrides.json')).default:slug==='time-and-session-liquidity-the-global-clock'?(await import('./runtime/trading-sessions-overrides.json')).default:slug==='kill-zones-explained'?(await import('./runtime/kill-zones-overrides.json')).default:slug==='asian-range-london-open'?(await import('./runtime/asian-london-overrides.json')).default:slug==='ict-lunch-afternoon-session-models'?(await import('./runtime/ny-lunch-afternoon-overrides.json')).default:slug==='the-complete-ict-top-down-model-and-execution-blueprint'?(await import('./runtime/top-down-analysis-overrides.json')).default:slug==='daily-bias'?(await import('./runtime/daily-bias-overrides.json')).default:slug==='core-content-month-3-institutional-sponsorship-and-traps'?(await import('./runtime/timeframe-selection-overrides.json')).default:slug==='core-content-month-5-quarterly-shifts-and-position-trading'?(await import('./runtime/ipda-lookbacks-overrides.json')).default:slug==='ict-chain-of-custody-of-price'?(await import('./runtime/chain-of-custody-overrides.json')).default:slug==='smt-divergence-mechanics'?(await import('./runtime/smt-divergence-overrides.json')).default:slug==='standard-deviation-projections'?(await import('./runtime/std-dev-projections-overrides.json')).default:slug==='market-alchemy-trading-all-time-highs-ath'?(await import('./runtime/market-alchemy-overrides.json')).default:slug==='building-market-narrative'?(await import('./runtime/market-narrative-overrides.json')).default:slug==='core-content-month-6-swing-trading-mastery'?(await import('./runtime/cot-reports-overrides.json')).default:slug==='inducement-false-breakouts'?(await import('./runtime/inducement-overrides.json')).default:slug==='0930-am-opening-range-theory'?(await import('./runtime/opening-range-overrides.json')).default:slug==='the-1st-presented-fvg-the-0931-rule'?(await import('./runtime/first-presented-fvg-overrides.json')).default:slug==='nq-es-premarket-session-rules-morning-engine'?(await import('./runtime/premarket-range-overrides.json')).default:slug==='opening-gap-matrices-ndog-nwog-csod'?(await import('./runtime/opening-gaps-overrides.json')).default:slug==='the-weekly-profile-and-five-day-delivery-model'?(await import('./runtime/weekly-profile-overrides.json')).default:slug==='the-12-weekly-profiles'?(await import('./runtime/weekly-profiles-overrides.json')).default:slug==='daily-profiles-and-intraday-power-of-three-po3'?(await import('./runtime/daily-profiles-overrides.json')).default:slug==='ict-time-price-grids-quadrants-octants'?(await import('./runtime/time-price-grids-overrides.json')).default:slug==='quarterly-theory-seasonality'?(await import('./runtime/quarterly-theory-overrides.json')).default:slug==='intraday-macro-windows'?(await import('./runtime/intraday-macros-overrides.json')).default:slug==='core-content-month-4-advanced-pd-arrays-and-yields'?(await import('./runtime/intermarket-yields-overrides.json')).default:slug==='candle-range-theory-crt-strategy'?(await import('./runtime/candle-range-theory-overrides.json')).default:slug==='entry-model-anatomy'?(await import('./runtime/entry-model-anatomy-overrides.json')).default:slug==='judas-swing'?(await import('./runtime/judas-swing-overrides.json')).default:slug==='unicorn-model'?(await import('./runtime/unicorn-model-overrides.json')).default:slug==='risk-management-basics'?(await import('./runtime/risk-management-overrides.json')).default:slug==='risk-reward-expectancy'?(await import('./runtime/risk-reward-expectancy-overrides.json')).default:slug==='stop-placement-invalidation'?(await import('./runtime/stop-placement-overrides.json')).default:slug==='trade-management'?(await import('./runtime/trade-management-overrides.json')).default:slug==='core-content-month-2-growing-small-accounts'?(await import('./runtime/small-accounts-overrides.json')).default:slug==='core-content-month-1-elements-of-trade-setup'?(await import('./runtime/market-conditions-overrides.json')).default:slug==='trading-psychology'?(await import('./runtime/trading-psychology-overrides.json')).default:slug==='patience-discipline-rules'?(await import('./runtime/patience-discipline-overrides.json')).default:slug==='building-a-trading-plan'?(await import('./runtime/trading-plan-overrides.json')).default:slug==='weekly-preparation-routine'?(await import('./runtime/weekly-prep-routine-overrides.json')).default:slug==='ict-replay-journaling-one-model-study'?(await import('./runtime/trade-journaling-overrides.json')).default:slug==='ict-2026-backtesting-journaling-trade-management'?(await import('./runtime/backtesting-study-overrides.json')).default:slug==='2026-onboarding-from-vision-to-execution'?(await import('./runtime/beginner-study-plan-overrides.json')).default:slug==='trader-abdullah-masood-masterclass'?(await import('./runtime/gold-trading-overrides.json')).default:slug==='nq-es-session-playbook'?(await import('./runtime/nq-es-playbook-overrides.json')).default:slug==='forex-pairs-study'?(await import('./runtime/forex-pairs-study-overrides.json')).default:slug==='crypto-btc-application'?(await import('./runtime/crypto-btc-application-overrides.json')).default:slug==='core-content-months-10-11-12-multi-asset-mega-trades-top-down'?(await import('./runtime/multi-asset-analysis-overrides.json')).default:{};
    return {...shared.default,...common.default,...lesson.default,...overrides};
  }
  if (path.startsWith('/tools/') || path.startsWith('/workbench/')) {
    let subPromise: Promise<{ default: TranslationCatalog }> | null = null;
    if (path.startsWith('/tools/masterclass/')) {
      subPromise = import('./runtime/tools-masterclass.json');
    } else if (path.startsWith('/tools/compare/')) {
      const loadCompare = glossaryCatalogs['./runtime/glossary/compare.json'];
      subPromise = Promise.all([
        import('./runtime/tools-glossary.json'),
        loadCompare ? loadCompare() : Promise.resolve({ default: {} }),
      ]).then(([common, cmp]) => ({ default: { ...common.default, ...cmp.default } }));
    } else if (path.startsWith('/tools/glossary/') || path.startsWith('/tools/concepts/') || path.startsWith('/workbench/glossary/')) {
      const catSlug = path.match(/^\/(?:tools|workbench)\/glossary\/([^/]+)\//)?.[1];
      const loadCat = catSlug ? glossaryCatalogs[`./runtime/glossary/${catSlug}.json`] : undefined;
      subPromise = loadCat
        ? Promise.all([import('./runtime/tools-glossary.json'), loadCat()]).then(([common, cat]) => ({
            default: { ...common.default, ...cat.default },
          }))
        : import('./runtime/tools-glossary.json');
    } else if (path.startsWith('/tools/chartlab/') || path.startsWith('/workbench/chartlab/')) {
      subPromise = import('./runtime/tools-chartlab.json');
    }
    const [tools, sub] = await Promise.all([
      import('./runtime/tools.json'),
      subPromise ?? Promise.resolve({ default: {} }),
    ]);
    return { ...shared.default, ...tools.default, ...sub.default };
  }
  if (path.startsWith('/articles/')) {
    const artSlug = path.match(/^\/articles\/([^/]+)\/$/)?.[1];
    const loadArticle = artSlug ? articleCatalogs[`./runtime/articles/${artSlug}.json`] : undefined;
    const [common, part] = await Promise.all([
      import('./runtime/articles.json'),
      loadArticle ? loadArticle() : Promise.resolve({ default: {} }),
    ]);
    return { ...shared.default, ...common.default, ...part.default };
  }
  if (path.startsWith('/masood/')) {
    const lectureId = path.match(/^\/masood\/lectures\/([^/]+)\/$/)?.[1];
    const loadLecture = lectureId ? masoodCatalogs[`./runtime/masood/${lectureId}.json`] : undefined;
    const [common, part] = await Promise.all([
      import('./runtime/masood.json'),
      loadLecture ? loadLecture() : Promise.resolve({ default: {} }),
    ]);
    return { ...shared.default, ...common.default, ...part.default };
  }
  const section = path.startsWith('/curriculum/') || path.startsWith('/learn/') ? await import('./runtime/chapters.json')
    : /^\/(?:about|privacy|terms|contact|disclaimer|adsense)\//.test(path) ? await import('./runtime/publisher.json')
    : { default: {} };
  const needsChapterFallback=path.startsWith('/curriculum/')||path.startsWith('/learn/');
  const common=needsChapterFallback?await import('./runtime/chapter-common.json'):{default:{}};
  const reused=needsChapterFallback?await Promise.all(fallbackParts.map(slug=>lessonCatalogs[`./runtime/lessons/${slug}.json`]!())):[];
  return { ...shared.default,...common.default, ...section.default,...Object.assign({},...reused.map(part=>part.default)) };
}
