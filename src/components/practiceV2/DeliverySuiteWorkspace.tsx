import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, Clock, Copy, Layers, Play, RotateCcw, ShieldAlert, Sparkles } from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';
import {
  loadNdxManifest,
  loadNdxSession,
  type NdxManifest,
  type NdxTimeframe,
  type OhlcvBar,
} from '../../data/marketData/ndx100Store';
import {
  formatEpochInTz,
  getActiveMacro,
  getActiveSessions,
  getNyDateIso,
  getNyMinutesOfDay,
  ICT_MACRO_WINDOWS,
  INDICES_SESSION_WINDOWS,
} from '../../data/marketData/sessionWindows';
import {
  DELIVERY_MODULES,
  getDeliveryModuleGuide,
  resolveDeliveryModuleId,
  type DeliveryModuleId,
} from '../../data/studioChart/deliveryCurriculum';
import { AlltraChartShell } from '../studioChart/AlltraChartShell';
import type { ChartOverlay, DrawingObject, StudioMode } from '../studioChart/types';
import { writeDeliverySuitePlan } from '../../utils/journal/crossLabBridge';
import type { JournalKillzone } from '../../utils/journal/types';

export type DeliverySuiteTab = DeliveryModuleId | 'macro-clock';

export interface DeliverySuiteWorkspaceProps {
  initialTab?: DeliverySuiteTab;
  selectedCaseId?: string;
}

const CASE_TO_MODULE: Record<string, { mod: DeliveryModuleId; bookmarkIdx: number }> = {
  a: { mod: 'ote-calculator', bookmarkIdx: 0 },
  b: { mod: 'killzones-clock', bookmarkIdx: 1 },
  c: { mod: 'judas-planner', bookmarkIdx: 2 },
  d: { mod: 'pd-dealing-range', bookmarkIdx: 3 },
  e: { mod: 'opening-range-gaps', bookmarkIdx: 4 },
  f: { mod: 'bias-profiles', bookmarkIdx: 5 },
};

const CONTRACT_SPECS = {
  NQ: { label: 'NQ ($20/pt · $4.00 RT)', pointValue: 20, roundTurnFee: 4.0 },
  MNQ: { label: 'MNQ ($2/pt · $1.20 RT)', pointValue: 2, roundTurnFee: 1.2 },
} as const;

type KillzoneJumpId = 'asia' | 'london' | 'ny-am' | 'ny-sb-am';

const KILLZONE_JUMP_WINDOWS: readonly {
  id: KillzoneJumpId;
  label: string;
  startMin: number;
  endMin: number;
  color: string;
}[] = [
  { id: 'asia', label: 'Asia 20:00–00:00', startMin: 20 * 60, endMin: 24 * 60, color: '#7c3aed' },
  { id: 'london', label: 'London 02:00–05:00', startMin: 2 * 60, endMin: 5 * 60, color: '#2563eb' },
  { id: 'ny-am', label: 'NY AM 08:30–11:00', startMin: 8 * 60 + 30, endMin: 11 * 60, color: '#0891b2' },
  { id: 'ny-sb-am', label: 'Silver Bullet 10:00–11:00', startMin: 10 * 60, endMin: 11 * 60, color: '#16a34a' },
];

export const DeliverySuiteWorkspace: React.FC<DeliverySuiteWorkspaceProps> = ({
  initialTab = 'ote-calculator',
  selectedCaseId,
}) => {
  const { href } = useTranslation();

  const [activeMod, setActiveMod] = useState<DeliveryModuleId>(() =>
    resolveDeliveryModuleId(initialTab),
  );
  const [tf, setTf] = useState<NdxTimeframe>('5m');
  const [sessionDate, setSessionDate] = useState<string>('');
  const [manifest, setManifest] = useState<NdxManifest | null>(null);
  const [allBars, setAllBars] = useState<OhlcvBar[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [orPlotted, setOrPlotted] = useState(false);
  const [oteProjected, setOteProjected] = useState(false);
  const [sdProjected, setSdProjected] = useState(false);
  const [activeKillzoneId, setActiveKillzoneId] = useState<KillzoneJumpId | null>(null);
  const [drawings, setDrawings] = useState<DrawingObject[]>([]);
  const [projectedOverlays, setProjectedOverlays] = useState<ChartOverlay[]>([]);
  const [nowEpoch, setNowEpoch] = useState<number>(() => Math.floor(Date.now() / 1000));
  const [copiedPlan, setCopiedPlan] = useState(false);
  const activeModRef = useRef<DeliveryModuleId>(activeMod);
  activeModRef.current = activeMod;

  // OTE & Risk state
  const [oteDir, setOteDir] = useState<'bull' | 'bear'>('bull');
  const [oteAnchorA, setOteAnchorA] = useState<number>(20000);
  const [oteAnchorB, setOteAnchorB] = useState<number>(20120);
  const [contractSym, setContractSym] = useState<'NQ' | 'MNQ'>('MNQ');
  const [riskBudget, setRiskBudget] = useState<number>(250);

  // Bias & Profiles state
  const [htfBias, setHtfBias] = useState<'Bullish' | 'Bearish' | 'Neutral'>('Bullish');
  const [dolTarget, setDolTarget] = useState<string>('Prior Day High / ERL');
  const [weeklyProfile, setWeeklyProfile] = useState<string>('Classic Expansion');
  const [newsRisk, setNewsRisk] = useState<'Clear' | 'CPI/NFP/FOMC Caution'>('Clear');

  useEffect(() => {
    setActiveMod(resolveDeliveryModuleId(initialTab));
  }, [initialTab]);

  // Auto-configure chart timeframe and reset transient overlays on module switch
  useEffect(() => {
    setProjectedOverlays([]);
    setActiveKillzoneId(null);
    setRevealed(false);
    setOrPlotted(false);
    setOteProjected(false);
    setSdProjected(false);
    if (activeMod === 'bias-profiles') {
      setTf('1d');
    } else if (activeMod === 'opening-range-gaps' || activeMod === 'ote-calculator') {
      setTf('5m');
    } else {
      setTf((cur) => (cur === '1h' || cur === '4h' || cur === '1d' ? '5m' : cur));
    }
  }, [activeMod]);

  // Live NY ET / PKT clock ticker
  useEffect(() => {
    const id = window.setInterval(() => setNowEpoch(Math.floor(Date.now() / 1000)), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Load manifest
  useEffect(() => {
    let alive = true;
    loadNdxManifest()
      .then((m) => {
        if (!alive) return;
        setManifest(m);
        if (!sessionDate) {
          const initial = m.bookmarks[0]?.dateIso || m.dateRange.to;
          if (initial) setSessionDate(initial);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // Wire Case A–F selection from PracticeLoopPage
  useEffect(() => {
    if (!selectedCaseId) return;
    const mapping = CASE_TO_MODULE[selectedCaseId.toLowerCase()];
    if (mapping) {
      setActiveMod(mapping.mod);
      if (manifest?.bookmarks.length) {
        const bm = manifest.bookmarks[mapping.bookmarkIdx % manifest.bookmarks.length];
        if (bm?.dateIso) setSessionDate(bm.dateIso);
      }
    }
  }, [selectedCaseId, manifest]);

  // Load session bars
  useEffect(() => {
    if (!sessionDate) return;
    let alive = true;
    setRevealed(false);
    setOrPlotted(false);
    setOteProjected(false);
    setSdProjected(false);
    loadNdxSession(sessionDate, tf)
      .then((loaded) => {
        if (!alive) return;
        if (activeModRef.current === 'bias-profiles' && tf === '1d' && loaded.length < 5) {
          setTf('4h');
          return;
        }
        setAllBars(loaded);
        if (loaded.length) {
          let hi = -Infinity;
          let lo = Infinity;
          for (const b of loaded) {
            if (b.high > hi) hi = b.high;
            if (b.low < lo) lo = b.low;
          }
          setOteAnchorA(Number(lo.toFixed(2)));
          setOteAnchorB(Number(hi.toFixed(2)));
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [sessionDate, tf]);

  const isIntraday = tf === '1m' || tf === '5m' || tf === '15m';
  const planCutoffIdx = useMemo(() => {
    if (!allBars.length) return 0;
    if (!isIntraday) return allBars.length;
    const at1000 = allBars.findIndex(
      (b) => getNyDateIso(b.time) === sessionDate && getNyMinutesOfDay(b.time) >= 10 * 60,
    );
    if (at1000 >= 12) return at1000;
    const intraday1000 = allBars.findIndex((b) => {
      const m = getNyMinutesOfDay(b.time);
      return m >= 10 * 60 && m < 16 * 60;
    });
    if (intraday1000 >= 12) return intraday1000;
    return Math.min(allBars.length, Math.max(15, Math.floor(allBars.length * 0.72)));
  }, [allBars, isIntraday, sessionDate]);

  const revealLimitIdx = useMemo(() => {
    if (!allBars.length) return 0;
    if (!isIntraday) return allBars.length;
    const stepBars = tf === '1m' ? 120 : tf === '5m' ? 24 : 8;
    return Math.min(allBars.length, planCutoffIdx + stepBars);
  }, [allBars, isIntraday, tf, planCutoffIdx]);

  const bars = useMemo(() => {
    if (!allBars.length) return [];
    if (!isIntraday) return allBars;
    if (activeMod === 'killzones-clock' && activeKillzoneId) {
      const kz = KILLZONE_JUMP_WINDOWS.find((w) => w.id === activeKillzoneId);
      if (kz) {
        const matchIndices: number[] = [];
        for (let i = 0; i < allBars.length; i++) {
          const b = allBars[i];
          const m = getNyMinutesOfDay(b.time);
          if (kz.id === 'asia') {
            if (m >= kz.startMin && m < kz.endMin) matchIndices.push(i);
          } else if (getNyDateIso(b.time) === sessionDate && m >= kz.startMin && m < kz.endMin) {
            matchIndices.push(i);
          }
        }
        if (!matchIndices.length && kz.id !== 'asia') {
          for (let i = 0; i < allBars.length; i++) {
            const m = getNyMinutesOfDay(allBars[i].time);
            if (m >= kz.startMin && m < kz.endMin) matchIndices.push(i);
          }
        }
        if (matchIndices.length) {
          const firstIdx = matchIndices[0];
          const lastIdx = matchIndices[matchIndices.length - 1];
          return allBars.slice(Math.max(0, firstIdx - 8), Math.min(allBars.length, lastIdx + 12));
        }
      }
    }
    return allBars.slice(0, revealed ? revealLimitIdx : planCutoffIdx);
  }, [allBars, isIntraday, activeMod, activeKillzoneId, sessionDate, revealed, revealLimitIdx, planCutoffIdx]);

  // Auto-sync OTE anchors to latest Fib drawing on canvas
  useEffect(() => {
    const latestFib = [...drawings].reverse().find((d) => d.tool === 'fib' && d.points.length >= 2);
    if (latestFib) {
      const p0 = latestFib.points[0].price;
      const p1 = latestFib.points[1].price;
      setOteAnchorA(Number(Math.min(p0, p1).toFixed(2)));
      setOteAnchorB(Number(Math.max(p0, p1).toFixed(2)));
      setOteDir(p1 >= p0 ? 'bull' : 'bear');
    }
  }, [drawings]);

  // OTE Math
  const oteCalc = useMemo(() => {
    const low = Math.min(oteAnchorA, oteAnchorB);
    const high = Math.max(oteAnchorA, oteAnchorB);
    const span = Math.max(0.25, high - low);
    const level = (r: number) =>
      oteDir === 'bull' ? high - span * r : low + span * r;
    const entry705 = level(0.705);
    const stopPrice = oteDir === 'bull' ? low : high;
    const stopPts = Math.abs(entry705 - stopPrice);
    const spec = CONTRACT_SPECS[contractSym];
    const perContractRisk = stopPts * spec.pointValue + spec.roundTurnFee;
    const contracts = perContractRisk > 0 ? Math.floor(riskBudget / perContractRisk) : 0;
    const dirSign = oteDir === 'bull' ? 1 : -1;
    return {
      low,
      high,
      eq50: level(0.5),
      ote62: level(0.62),
      ote705: entry705,
      ote79: level(0.79),
      stopPrice,
      stopPts,
      contracts,
      estRisk: contracts * perContractRisk,
      tp1: entry705 + dirSign * stopPts,
      tp2: entry705 + dirSign * stopPts * 2,
      tp3: entry705 + dirSign * stopPts * 3,
    };
  }, [oteAnchorA, oteAnchorB, oteDir, contractSym, riskBudget]);

  // Auto-computed Opening Range (09:30–10:00 ET) from real session bars
  const openingRange = useMemo(() => {
    const orBars = bars.filter((b) => {
      const m = getNyMinutesOfDay(b.time);
      return m >= 9 * 60 + 30 && m < 10 * 60;
    });
    if (!orBars.length) return null;
    let hi = -Infinity;
    let lo = Infinity;
    for (const b of orBars) {
      if (b.high > hi) hi = b.high;
      if (b.low < lo) lo = b.low;
    }
    return {
      high: hi,
      low: lo,
      mid: (hi + lo) / 2,
      range: hi - lo,
      open0930: orBars[0].open,
    };
  }, [bars]);

  // Auto-computed Judas / Manipulation Range (syncs to latest rect or Asia range)
  const judasRange = useMemo(() => {
    const latestRect = [...drawings]
      .reverse()
      .find((d) => (d.tool === 'rect' || d.tool === 'pdarray') && d.points.length >= 2);
    if (latestRect) {
      const p0 = latestRect.points[0].price;
      const p1 = latestRect.points[1].price;
      const hi = Math.max(p0, p1);
      const lo = Math.min(p0, p1);
      return { source: 'Chart Rectangle', high: hi, low: lo, span: Math.max(0.25, hi - lo) };
    }
    const asiaBars = bars.filter((b) => getNyMinutesOfDay(b.time) >= 20 * 60);
    const sample = asiaBars.length >= 4 ? asiaBars : bars.slice(0, Math.min(30, bars.length));
    if (!sample.length) return null;
    let hi = -Infinity;
    let lo = Infinity;
    for (const b of sample) {
      if (b.high > hi) hi = b.high;
      if (b.low < lo) lo = b.low;
    }
    return { source: asiaBars.length >= 4 ? 'Asia Range (20:00–00:00 ET)' : 'Initial Session Range', high: hi, low: lo, span: Math.max(0.25, hi - lo) };
  }, [drawings, bars]);

  // PD Array Matrix classification
  const pdClassification = useMemo(() => {
    if (!bars.length) return null;
    let hi = -Infinity;
    let lo = Infinity;
    for (const b of bars) {
      if (b.high > hi) hi = b.high;
      if (b.low < lo) lo = b.low;
    }
    const eq = (hi + lo) / 2;
    const latestBox = [...drawings]
      .reverse()
      .find((d) => (d.tool === 'pdarray' || d.tool === 'rect') && d.points.length >= 2);
    const boxMid = latestBox
      ? (latestBox.points[0].price + latestBox.points[1].price) / 2
      : bars[bars.length - 1].close;
    return {
      high: hi,
      low: lo,
      eq,
      boxMid,
      zone: boxMid < eq ? 'Discount (< 50%)' : 'Premium (> 50%)',
      source: latestBox ? 'Selected Chart Box' : 'Current Close',
    };
  }, [bars, drawings]);

  const activeGuide = useMemo(() => getDeliveryModuleGuide(activeMod), [activeMod]);
  const activeSessions = getActiveSessions(nowEpoch);
  const activeMacro = getActiveMacro(nowEpoch);

  useEffect(() => {
    const kzMap: Record<KillzoneJumpId, JournalKillzone> = {
      asia: 'Asia',
      london: 'London',
      'ny-am': 'NY AM',
      'ny-sb-am': 'NY Silver Bullet AM',
    };
    writeDeliverySuitePlan({
      version: 1,
      updatedAt: new Date().toISOString(),
      sessionDate: sessionDate || new Date().toLocaleDateString('en-CA'),
      htfBias,
      dol: dolTarget,
      weeklyProfile,
      newsRisk,
      oteLevel: `${oteDir.toUpperCase()} 0.705=${oteCalc.ote705.toFixed(2)} (SL ${oteCalc.stopPrice.toFixed(2)})`,
      killzone: activeKillzoneId ? kzMap[activeKillzoneId] : 'NY AM',
      pdZone: pdClassification?.zone,
    });
  }, [
    sessionDate,
    htfBias,
    dolTarget,
    weeklyProfile,
    newsRisk,
    oteDir,
    oteCalc.ote705,
    oteCalc.stopPrice,
    activeKillzoneId,
    pdClassification?.zone,
  ]);

  const handleCopySessionPlan = async () => {
    const lines = [
      `LearnSMC NDX100 Session Plan — ${sessionDate || 'Current Session'}`,
      `HTF Bias: ${htfBias} | Weekly Profile: ${weeklyProfile} | News Risk: ${newsRisk}`,
      `Draw on Liquidity: ${dolTarget}`,
      `OTE (${oteDir.toUpperCase()}): 0.62=${oteCalc.ote62.toFixed(2)} | 0.705=${oteCalc.ote705.toFixed(2)} | 0.79=${oteCalc.ote79.toFixed(2)} | Stop=${oteCalc.stopPrice.toFixed(2)} (${oteCalc.contracts} ${contractSym})`,
      openingRange
        ? `09:30–10:00 OR: High=${openingRange.high.toFixed(2)} | 50%=${openingRange.mid.toFixed(2)} | Low=${openingRange.low.toFixed(2)}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(lines);
      setCopiedPlan(true);
      window.setTimeout(() => setCopiedPlan(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const projectOteRays = () => {
    setOteProjected(true);
    setProjectedOverlays([
      { id: 'ote_62', kind: 'hline', price: oteCalc.ote62, label: `OTE 0.62 (${oteCalc.ote62.toFixed(2)})`, color: '#2563eb', dashed: true },
      { id: 'ote_705', kind: 'hline', price: oteCalc.ote705, label: `OTE 0.705 (${oteCalc.ote705.toFixed(2)})`, color: '#16a34a', dashed: false },
      { id: 'ote_79', kind: 'hline', price: oteCalc.ote79, label: `OTE 0.79 (${oteCalc.ote79.toFixed(2)})`, color: '#2563eb', dashed: true },
      { id: 'ote_sl', kind: 'hline', price: oteCalc.stopPrice, label: `Invalidation (${oteCalc.stopPrice.toFixed(2)})`, color: '#dc2626', dashed: true },
    ]);
  };

  const projectOrRays = () => {
    if (!openingRange) return;
    setOrPlotted(true);
    setProjectedOverlays([
      { id: 'or_hi', kind: 'hline', price: openingRange.high, label: `OR High (${openingRange.high.toFixed(2)})`, color: '#2563eb', dashed: false },
      { id: 'or_mid', kind: 'hline', price: openingRange.mid, label: `OR 50% (${openingRange.mid.toFixed(2)})`, color: '#64748b', dashed: true },
      { id: 'or_lo', kind: 'hline', price: openingRange.low, label: `OR Low (${openingRange.low.toFixed(2)})`, color: '#dc2626', dashed: false },
    ]);
  };

  const projectSdRays = (dir: 'bull' | 'bear') => {
    if (!judasRange) return;
    setSdProjected(true);
    const mults = [1.0, 1.5, 2.0, 2.5, 4.0];
    setProjectedOverlays(
      mults.map((m) => {
        const p = dir === 'bull' ? judasRange.high + judasRange.span * m : judasRange.low - judasRange.span * m;
        return {
          id: `sd_${dir}_${m}`,
          kind: 'hline',
          price: p,
          label: `SD -${m.toFixed(1)}× (${p.toFixed(2)})`,
          color: m === 2.0 || m === 2.5 ? '#16a34a' : '#7c3aed',
          dashed: true,
        };
      }),
    );
  };

  const hasHline = drawings.some((d) => d.tool === 'hline');
  const hasRect = drawings.some((d) => d.tool === 'rect' || d.tool === 'pdarray');
  const hasFib = drawings.some((d) => d.tool === 'fib');

  const moduleOverlays = useMemo<ChartOverlay[]>(() => {
    if (!bars.length) return [];
    if (activeMod === 'killzones-clock' && activeKillzoneId) {
      const kz = KILLZONE_JUMP_WINDOWS.find((w) => w.id === activeKillzoneId);
      if (!kz) return [];
      const kzBars = bars.filter((b) => {
        const m = getNyMinutesOfDay(b.time);
        if (kz.id === 'asia') return m >= kz.startMin && m < kz.endMin;
        return (getNyDateIso(b.time) === sessionDate || bars.length < 100) && m >= kz.startMin && m < kz.endMin;
      });
      if (!kzBars.length) return [];
      let hi = -Infinity;
      let lo = Infinity;
      for (const b of kzBars) {
        if (b.high > hi) hi = b.high;
        if (b.low < lo) lo = b.low;
      }
      return [
        {
          id: `kz_box_${kz.id}`,
          kind: 'box',
          startEpoch: kzBars[0].time,
          endEpoch: kzBars[kzBars.length - 1].time,
          high: hi,
          low: lo,
          color: kz.color,
          dashed: true,
          opacity: 0.9,
          label: kz.label,
        },
      ];
    }
    if (activeMod === 'judas-planner') {
      const asiaBars = bars.filter((b) => getNyMinutesOfDay(b.time) >= 20 * 60);
      const sample = asiaBars.length >= 4 ? asiaBars : bars.slice(0, Math.min(30, bars.length));
      if (!sample.length) return [];
      let hi = -Infinity;
      let lo = Infinity;
      for (const b of sample) {
        if (b.high > hi) hi = b.high;
        if (b.low < lo) lo = b.low;
      }
      return [
        {
          id: 'judas_asia_range',
          kind: 'box',
          startEpoch: sample[0].time,
          endEpoch: sample[sample.length - 1].time,
          high: hi,
          low: lo,
          color: '#7c3aed',
          dashed: true,
          showMidline: true,
          label: asiaBars.length >= 4 ? 'Asia Range (20:00–00:00 ET)' : 'Initial Session Range',
        },
      ];
    }
    if (activeMod === 'pd-dealing-range' && pdClassification) {
      return [
        {
          id: 'pd_dr_high',
          kind: 'hline',
          price: pdClassification.high,
          label: `Dealing Range High (${pdClassification.high.toFixed(2)})`,
          color: '#dc2626',
          dashed: false,
        },
        {
          id: 'pd_dr_eq',
          kind: 'hline',
          price: pdClassification.eq,
          label: `50% Equilibrium (${pdClassification.eq.toFixed(2)})`,
          color: '#64748b',
          dashed: true,
        },
        {
          id: 'pd_dr_low',
          kind: 'hline',
          price: pdClassification.low,
          label: `Dealing Range Low (${pdClassification.low.toFixed(2)})`,
          color: '#16a34a',
          dashed: false,
        },
      ];
    }
    return [];
  }, [activeMod, activeKillzoneId, bars, sessionDate, pdClassification]);

  const combinedOverlays = useMemo(
    () => [...moduleOverlays, ...projectedOverlays],
    [moduleOverlays, projectedOverlays],
  );

  const taskDone = useMemo(() => {
    switch (activeMod) {
      case 'bias-profiles':
        return hasHline;
      case 'killzones-clock':
        return activeKillzoneId !== null && hasHline;
      case 'opening-range-gaps':
        return (orPlotted || hasRect) && revealed;
      case 'ote-calculator':
        return hasFib || oteProjected;
      case 'judas-planner':
        return sdProjected || hasRect;
      case 'pd-dealing-range':
        return hasRect;
    }
  }, [activeMod, hasHline, activeKillzoneId, orPlotted, hasRect, revealed, hasFib, oteProjected, sdProjected]);

  const taskInstruction = useMemo(() => {
    switch (activeMod) {
      case 'bias-profiles':
        return 'Pick Bullish/Bearish Bias in the dock, then press [Alt+H] to mark your Draw on Liquidity (PDH/PDL) on the chart.';
      case 'killzones-clock':
        return 'Click a Killzone window to jump there, then press [Alt+H] to mark its High & Low.';
      case 'opening-range-gaps':
        return 'Click Plot 09:30–10:00 OR (or draw Box [R]) to project High / 50% / Low, then click Reveal Next 2 Hours.';
      case 'ote-calculator':
        return 'Press [F] and drag from Swing Low to Swing High to live-sync 0.62 / 0.705 / 0.79 OTE & MNQ contracts—or click Plot Example OTE.';
      case 'judas-planner':
        return 'Click Project Bull SD or Project Bear SD (or draw your own Judas Box [R]) to plot -1.0× to -4.0× targets on the candles.';
      case 'pd-dealing-range':
        return 'Draw a Box [R] on a Discount PD Array (below 50% EQ) — the dock immediately grades Discount vs. Premium.';
    }
  }, [activeMod]);

  const revealOutcome = useMemo(() => {
    if (!revealed || !isIntraday || revealLimitIdx <= planCutoffIdx) return null;
    const futureBars = allBars.slice(planCutoffIdx, revealLimitIdx);
    if (!futureBars.length) return null;
    const zoneLo = Math.min(oteCalc.ote62, oteCalc.ote79);
    const zoneHi = Math.max(oteCalc.ote62, oteCalc.ote79);
    const zoneTapped = futureBars.some((b) => b.low <= zoneHi && b.high >= zoneLo);
    const hlinePrice = [...drawings].reverse().find((d) => d.tool === 'hline')?.points[0]?.price;
    const targetPrice = hlinePrice ?? oteCalc.tp1;
    const dolReached = futureBars.some((b) => b.low <= targetPrice && b.high >= targetPrice);
    return { zoneTapped, dolReached, targetLabel: hlinePrice !== undefined ? 'Marked DOL' : '1R Target' };
  }, [revealed, isIntraday, revealLimitIdx, planCutoffIdx, allBars, oteCalc, drawings]);

  const topBannerSlot = (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        padding: '6px 12px',
        background: '#f8fafc',
        borderBottom: '1px solid #e2e8f0',
        fontSize: 12,
        color: '#0f172a',
        flexWrap: 'wrap',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', minWidth: 0, flex: 1 }}>
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            padding: '2px 7px',
            borderRadius: 5,
            background: '#eff6ff',
            color: '#1d4ed8',
            whiteSpace: 'nowrap',
          }}
        >
          {activeGuide.shortLabel}
        </span>
        <span style={{ fontWeight: 500, color: '#0f172a', minWidth: 0 }}>{taskInstruction}</span>

        {activeMod === 'killzones-clock' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
            {KILLZONE_JUMP_WINDOWS.map((kz) => (
              <button
                key={kz.id}
                type="button"
                className={`studio-btn studio-num${activeKillzoneId === kz.id ? ' is-active' : ''}`}
                style={{ height: 24, fontSize: 11, padding: '0 7px' }}
                onClick={() => {
                  setActiveKillzoneId(kz.id);
                  if (!isIntraday) setTf('5m');
                }}
              >
                {kz.label}
              </button>
            ))}
          </div>
        )}

        {activeMod === 'opening-range-gaps' && openingRange && (
          <button
            type="button"
            className={`studio-btn${orPlotted ? ' is-active' : ''}`}
            style={{ height: 24, fontSize: 11 }}
            onClick={projectOrRays}
          >
            Plot 09:30–10:00 OR
          </button>
        )}

        {activeMod === 'ote-calculator' && (
          <button
            type="button"
            className={`studio-btn${oteProjected ? ' is-active' : ''}`}
            style={{ height: 24, fontSize: 11 }}
            onClick={projectOteRays}
          >
            <Sparkles size={11} />
            Plot Example OTE
          </button>
        )}

        {activeMod === 'judas-planner' && judasRange && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="studio-btn is-active"
              style={{ height: 24, fontSize: 11 }}
              onClick={() => projectSdRays('bull')}
            >
              Project Bull SD
            </button>
            <button
              type="button"
              className="studio-btn"
              style={{ height: 24, fontSize: 11 }}
              onClick={() => projectSdRays('bear')}
            >
              Project Bear SD
            </button>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', flexShrink: 0 }}>
        {revealOutcome && (
          <span
            className="studio-num"
            style={{
              padding: '2px 8px',
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 600,
              background: revealOutcome.dolReached ? '#dcfce7' : '#fef3c7',
              color: revealOutcome.dolReached ? '#166534' : '#92400e',
            }}
          >
            {revealOutcome.zoneTapped ? 'Zone Tapped' : 'Zone Missed'} ·{' '}
            {revealOutcome.dolReached ? `${revealOutcome.targetLabel} Reached` : `${revealOutcome.targetLabel} Unreached`}
          </span>
        )}
        {isIntraday && allBars.length > planCutoffIdx && activeMod !== 'killzones-clock' && (
          <button
            type="button"
            className={`studio-btn${revealed ? '' : ' is-active'}`}
            style={{ height: 24, fontSize: 11 }}
            onClick={() => setRevealed((v) => !v)}
          >
            {revealed ? <RotateCcw size={11} /> : <Play size={11} />}
            {revealed ? 'Reset Plan View' : 'Reveal Next 2 Hours'}
          </button>
        )}
        {taskDone && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              padding: '2px 8px',
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 700,
              background: '#dcfce7',
              color: '#15803d',
              whiteSpace: 'nowrap',
            }}
          >
            ✓ Done
          </span>
        )}
      </div>
    </div>
  );

  const handleModeChange = (nextMode: StudioMode) => {
    if (nextMode === 'delivery') return;
    const target =
      nextMode === 'chartlab' ? href('/tools/chartlab/') : href('/tools/backtest/');
    window.location.assign(target);
  };

  const headerMetricsSlot = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5 }}>
      <span className="studio-num" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#0f172a', fontWeight: 600 }}>
        <Clock size={12} />
        ET {formatEpochInTz(nowEpoch, 'ET')} · PKT {formatEpochInTz(nowEpoch, 'PKT')}
      </span>
      <span
        style={{
          padding: '2px 7px',
          borderRadius: 999,
          fontWeight: 600,
          background: activeSessions.length || activeMacro ? '#dbeafe' : '#f1f5f9',
          color: activeSessions.length || activeMacro ? '#1d4ed8' : '#475569',
        }}
      >
        {activeMacro
          ? `${activeMacro.label} (${activeMacro.startEt})`
          : activeSessions.length
            ? `${activeSessions[0].label} (${activeSessions[0].startEt}–${activeSessions[0].endEt} ET)`
            : 'NY AM Indices: 08:30–11:00 ET'}
      </span>
    </div>
  );

  const headerActionSlot = (
    <button type="button" className="studio-btn is-active" onClick={() => void handleCopySessionPlan()}>
      {copiedPlan ? <Check size={13} /> : <Copy size={13} />}
      {copiedPlan ? 'Copied' : 'Copy Session Plan'}
    </button>
  );

  const guideContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>
          Mechanism
        </div>
        <p style={{ margin: '4px 0 0' }}>{activeGuide.mechanism}</p>
      </div>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>
          Chart Protocol
        </div>
        <ol style={{ margin: '4px 0 0', paddingLeft: 18 }}>
          {activeGuide.protocol.map((step) => (
            <li key={step} style={{ marginBottom: 4 }}>{step}</li>
          ))}
        </ol>
      </div>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>
          Exact Specifications
        </div>
        <div style={{ marginTop: 6, border: '1px solid #e2e8f0', borderRadius: 6, overflow: 'hidden' }}>
          {activeGuide.exactSpecs.map((row) => (
            <div
              key={row.label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 8,
                padding: '6px 8px',
                borderBottom: '1px solid #f1f5f9',
                fontSize: 12,
              }}
            >
              <span style={{ fontWeight: 600 }}>{row.label}</span>
              <span className="studio-num" style={{ color: '#0f172a' }}>{row.value}</span>
            </div>
          ))}
        </div>
      </div>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#b91c1c' }}>
          Invalidation & Stand-Aside Rules
        </div>
        <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
          {activeGuide.invalidation.map((inv) => (
            <li key={inv} style={{ marginBottom: 4 }}>{inv}</li>
          ))}
        </ul>
      </div>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b', marginBottom: 4 }}>
          Curriculum Chapters ({activeGuide.chapters.length})
        </div>
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          {activeGuide.chapters.map((ch) => (
            <li key={ch.slug} style={{ marginBottom: 4 }}>
              <a
                href={href(`/learn/${ch.slug}/`)}
                style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'underline' }}
              >
                {ch.title}
              </a>
              <span style={{ color: '#64748b', fontSize: 11.5 }}> — {ch.role}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  const rightDockSlot = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
        {DELIVERY_MODULES.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`studio-btn${activeMod === m.id ? ' is-active' : ''}`}
            style={{ justifyContent: 'center', fontSize: 11, padding: '0 4px' }}
            onClick={() => setActiveMod(m.id)}
          >
            {m.shortLabel}
          </button>
        ))}
      </div>

      <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>{activeGuide.title}</div>
      <div style={{ color: '#64748b', fontSize: 11.5 }}>{activeGuide.subtitle}</div>

      {activeMod === 'killzones-clock' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontWeight: 600 }}>Indices Sessions (NDX100 / NQ)</div>
          {INDICES_SESSION_WINDOWS.map((w) => {
            const jumpMatch = KILLZONE_JUMP_WINDOWS.find((k) => k.id === w.id);
            if (jumpMatch) {
              return (
                <button
                  key={w.id}
                  type="button"
                  className={`studio-btn${activeKillzoneId === jumpMatch.id ? ' is-active' : ''}`}
                  style={{ display: 'flex', justifyContent: 'space-between', width: '100%', padding: '4px 8px', fontSize: 11.5 }}
                  onClick={() => {
                    setActiveKillzoneId(jumpMatch.id);
                    if (!isIntraday) setTf('5m');
                  }}
                >
                  <span>{w.label}</span>
                  <span className="studio-num" style={{ fontWeight: 600 }}>{w.startEt}–{w.endEt} ET</span>
                </button>
              );
            }
            return (
              <div key={w.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 6px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 5 }}>
                <span>{w.label}</span>
                <span className="studio-num" style={{ fontWeight: 600 }}>{w.startEt}–{w.endEt} ET</span>
              </div>
            );
          })}
          <div style={{ fontWeight: 600, marginTop: 4 }}>20-Min ICT Macro Windows</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
            {ICT_MACRO_WINDOWS.map((m) => (
              <div key={m.id} className="studio-num" style={{ padding: '4px 6px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 5, fontSize: 11 }}>
                {m.startEt}–{m.endEt}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeMod === 'ote-calculator' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', gap: 4 }}>
            <button type="button" className={`studio-btn${oteDir === 'bull' ? ' is-active' : ''}`} style={{ flex: 1, justifyContent: 'center' }} onClick={() => setOteDir('bull')}>Bullish OTE</button>
            <button type="button" className={`studio-btn${oteDir === 'bear' ? ' is-active' : ''}`} style={{ flex: 1, justifyContent: 'center' }} onClick={() => setOteDir('bear')}>Bearish OTE</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <label style={{ fontSize: 11 }}>Anchor Low
              <input type="number" min={0} step="0.25" value={oteAnchorA} onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) setOteAnchorA(Math.max(0, v)); }} onBlur={() => setOteAnchorA((v) => (Number.isFinite(v) ? Math.max(0, v) : 0))} style={{ width: '100%', padding: 4, border: '1px solid #cbd5e1', borderRadius: 4 }} />
            </label>
            <label style={{ fontSize: 11 }}>Anchor High
              <input type="number" min={0} step="0.25" value={oteAnchorB} onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) setOteAnchorB(Math.max(0, v)); }} onBlur={() => setOteAnchorB((v) => (Number.isFinite(v) ? Math.max(0, v) : 0))} style={{ width: '100%', padding: 4, border: '1px solid #cbd5e1', borderRadius: 4 }} />
            </label>
            <label style={{ fontSize: 11 }}>Contract
              <select value={contractSym} onChange={(e) => setContractSym(e.target.value as 'NQ' | 'MNQ')} style={{ width: '100%', padding: 4, border: '1px solid #cbd5e1', borderRadius: 4 }}>
                <option value="MNQ">MNQ ($2/pt)</option>
                <option value="NQ">NQ ($20/pt)</option>
              </select>
            </label>
            <label style={{ fontSize: 11 }}>Risk Budget ($)
              <input type="number" min={25} step={25} value={riskBudget} onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) setRiskBudget(Math.max(0, v)); }} onBlur={() => setRiskBudget((v) => (Number.isFinite(v) ? Math.max(25, v) : 25))} style={{ width: '100%', padding: 4, border: '1px solid #cbd5e1', borderRadius: 4 }} />
            </label>
          </div>
          <div className="studio-num" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 6, padding: 8, display: 'grid', gridTemplateColumns: '1fr auto', gap: 4 }}>
            <span>0.620 Retrace</span><strong>{oteCalc.ote62.toFixed(2)}</strong>
            <span>0.705 Sweet Spot</span><strong style={{ color: '#15803d' }}>{oteCalc.ote705.toFixed(2)}</strong>
            <span>0.790 Deep OTE</span><strong>{oteCalc.ote79.toFixed(2)}</strong>
            <span>Stop ({oteCalc.stopPts.toFixed(2)} pts)</span><strong style={{ color: '#dc2626' }}>{oteCalc.stopPrice.toFixed(2)}</strong>
            <span>Whole Contracts</span><strong>{oteCalc.contracts} {contractSym}</strong>
            <span>1R / 2R / 3R</span><span>{oteCalc.tp1.toFixed(0)} / {oteCalc.tp2.toFixed(0)} / {oteCalc.tp3.toFixed(0)}</span>
          </div>
          <button type="button" className="studio-btn is-active" style={{ justifyContent: 'center' }} onClick={projectOteRays}>
            <Sparkles size={13} /> Plot Example OTE
          </button>
        </div>
      )}

      {activeMod === 'opening-range-gaps' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {openingRange ? (
            <>
              <div className="studio-num" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 6, padding: 8, display: 'grid', gridTemplateColumns: '1fr auto', gap: 4 }}>
                <span>09:30 Open</span><strong>{openingRange.open0930.toFixed(2)}</strong>
                <span>OR High (09:30–10:00)</span><strong>{openingRange.high.toFixed(2)}</strong>
                <span>OR 50% Midpoint</span><strong>{openingRange.mid.toFixed(2)}</strong>
                <span>OR Low (09:30–10:00)</span><strong>{openingRange.low.toFixed(2)}</strong>
                <span>OR Width</span><strong>{openingRange.range.toFixed(2)} pts</strong>
              </div>
              <button type="button" className="studio-btn is-active" style={{ justifyContent: 'center' }} onClick={projectOrRays}>
                <Sparkles size={13} /> Project OR Levels on Chart
              </button>
            </>
          ) : (
            <div style={{ padding: 8, background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 6, color: '#64748b' }}>
              No 09:30–10:00 ET bars in current view. Switch to 1m or 5m on a NY session date.
            </div>
          )}
        </div>
      )}

      {activeMod === 'judas-planner' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {judasRange && (
            <>
              <div style={{ fontSize: 11, color: '#64748b' }}>Source: {judasRange.source}</div>
              <div className="studio-num" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 6, padding: 8, display: 'grid', gridTemplateColumns: '1fr auto', gap: 4 }}>
                <span>Range High</span><strong>{judasRange.high.toFixed(2)}</strong>
                <span>Range Low</span><strong>{judasRange.low.toFixed(2)}</strong>
                <span>Range Span</span><strong>{judasRange.span.toFixed(2)} pts</strong>
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                <button type="button" className="studio-btn is-active" style={{ flex: 1, justifyContent: 'center' }} onClick={() => projectSdRays('bull')}>
                  Project Bull SD
                </button>
                <button type="button" className="studio-btn" style={{ flex: 1, justifyContent: 'center' }} onClick={() => projectSdRays('bear')}>
                  Project Bear SD
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {activeMod === 'bias-profiles' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label style={{ fontSize: 11 }}>HTF Daily Bias
            <select value={htfBias} onChange={(e) => setHtfBias(e.target.value as 'Bullish' | 'Bearish' | 'Neutral')} style={{ width: '100%', padding: 5, border: '1px solid #cbd5e1', borderRadius: 5, background: '#ffffff' }}>
              <option value="Bullish">Bullish</option>
              <option value="Bearish">Bearish</option>
              <option value="Neutral">Neutral / Wait</option>
            </select>
          </label>
          <label style={{ fontSize: 11 }}>Draw on Liquidity (DOL)
            <input
              type="text"
              value={dolTarget}
              onChange={(e) => setDolTarget(e.target.value)}
              style={{ width: '100%', padding: 5, border: '1px solid #cbd5e1', borderRadius: 5, background: '#ffffff' }}
            />
          </label>
          <label style={{ fontSize: 11 }}>Weekly Profile Template
            <select value={weeklyProfile} onChange={(e) => setWeeklyProfile(e.target.value)} style={{ width: '100%', padding: 5, border: '1px solid #cbd5e1', borderRadius: 5, background: '#ffffff' }}>
              <option value="Classic Expansion">Classic Expansion</option>
              <option value="Midweek Reversal">Midweek Reversal</option>
              <option value="Seek & Destroy">Seek &amp; Destroy (Two-Sided)</option>
              <option value="Consolidation Reversal">Consolidation Reversal</option>
            </select>
          </label>
          <label style={{ fontSize: 11 }}>Economic News Risk
            <select value={newsRisk} onChange={(e) => setNewsRisk(e.target.value as 'Clear' | 'CPI/NFP/FOMC Caution')} style={{ width: '100%', padding: 5, border: '1px solid #cbd5e1', borderRadius: 5, background: '#ffffff' }}>
              <option value="Clear">Clear Session</option>
              <option value="CPI/NFP/FOMC Caution">CPI / NFP / FOMC Caution</option>
            </select>
          </label>
        </div>
      )}

      {activeMod === 'pd-dealing-range' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {pdClassification && (
            <div className="studio-num" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 6, padding: 8, display: 'grid', gridTemplateColumns: '1fr auto', gap: 4 }}>
              <span>Range High</span><strong>{pdClassification.high.toFixed(2)}</strong>
              <span>50% Equilibrium</span><strong>{pdClassification.eq.toFixed(2)}</strong>
              <span>Range Low</span><strong>{pdClassification.low.toFixed(2)}</strong>
              <span>{pdClassification.source}</span><strong style={{ color: pdClassification.zone.startsWith('Discount') ? '#16a34a' : '#dc2626' }}>{pdClassification.zone}</strong>
            </div>
          )}
          <div style={{ fontSize: 11.5, background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 6, padding: 8 }}>
            <div style={{ fontWeight: 600, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Layers size={12} /> Ranked PD Array Hierarchy
            </div>
            <div>1. Mitigation / Breaker Block</div>
            <div>2. Fair Value Gap (FVG / IFVG)</div>
            <div>3. Order Block (OB)</div>
            <div>4. Old High / Old Low (ERL)</div>
          </div>
        </div>
      )}

      {projectedOverlays.length > 0 && (
        <button type="button" className="studio-btn" style={{ justifyContent: 'center' }} onClick={() => setProjectedOverlays([])}>
          Clear Projected Levels
        </button>
      )}

      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 8 }}>
        <div style={{ fontWeight: 700, fontSize: 11.5, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
          <BookOpen size={12} /> Linked Chapters ({activeGuide.chapters.length})
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {activeGuide.chapters.map((ch) => (
            <a
              key={ch.slug}
              href={href(`/learn/${ch.slug}/`)}
              style={{ color: '#2563eb', textDecoration: 'underline', fontSize: 11.5 }}
            >
              {ch.title}
            </a>
          ))}
        </div>
      </div>

      <div style={{ fontSize: 11, color: '#64748b', display: 'flex', alignItems: 'flex-start', gap: 5 }}>
        <ShieldAlert size={13} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>Click “Lesson Guide” in the header for full mechanism, protocol, exact specs, and invalidation rules.</span>
      </div>
    </div>
  );

  return (
    <AlltraChartShell
      mode="delivery"
      onModeChange={handleModeChange}
      timeframe={tf}
      onTimeframeChange={setTf}
      sessionDateIso={sessionDate}
      onSessionDateChange={setSessionDate}
      bars={bars}
      overlays={combinedOverlays}
      drawings={drawings}
      onDrawingCreated={(d) => setDrawings((prev) => [...prev, d])}
      onDrawingUpdated={(d) => setDrawings((prev) => prev.map((x) => (x.id === d.id ? d : x)))}
      onDrawingDeleted={(id) => setDrawings((prev) => prev.filter((x) => x.id !== id))}
      guideTitle="Lesson Guide"
      guideContent={guideContent}
      topBannerSlot={topBannerSlot}
      headerMetricsSlot={headerMetricsSlot}
      headerActionSlot={headerActionSlot}
      rightDockSlot={rightDockSlot}
    />
  );
};

export default DeliverySuiteWorkspace;
