export interface NySessionInputs {
  morningLow: number;
  morningObjective: number;
  currentMorningLevel: number;
  lunchLow: number;
  lunchHigh: number;
  testClosePrice: number;
  nyHour: number;
  nyMinute: number;
}

export type NySubWindowId =
  | 'lunch-hour'
  | 'pm-opening-range'
  | 'pm-mid-session'
  | 'pm-late-macro'
  | 'moc-imbalance'
  | 'post-cash-futures';

export type LunchBranchClassification =
  | 'continuation-candidate'
  | 'wick-fakeout-reversal'
  | 'bearish-breakdown'
  | 'balanced-no-break';

export interface NySessionAnalysis {
  totalPlannedMove: number;
  completedPercent: number;
  remainingDistance: number;
  objectiveReached: boolean;
  lunchRangeWidth: number;
  lunchMidpoint: number;
  activeWindowId: NySubWindowId;
  activeWindowLabel: string;
  branchClass: LunchBranchClassification;
  branchLabel: string;
  branchNote: string;
  minutesToCashClose: number;
  expirySeverity: 'normal' | 'caution' | 'late-expiry' | 'post-cash';
  expiryGuidance: string;
}

export function classifyNySubWindow(nyHour: number, nyMinute: number): {
  id: NySubWindowId;
  label: string;
} {
  const mins = nyHour * 60 + nyMinute;
  if (mins < 13 * 60 + 30) {
    return { id: 'lunch-hour', label: 'NY Lunch Interval (12:00–13:30 ET)' };
  }
  if (mins < 14 * 60) {
    return { id: 'pm-opening-range', label: 'Afternoon Opening Range (13:30–14:00 ET)' };
  }
  if (mins < 14 * 60 + 50) {
    return { id: 'pm-mid-session', label: 'Mid-Afternoon Delivery (14:00–14:50 ET)' };
  }
  if (mins <= 15 * 60 + 10) {
    return { id: 'pm-late-macro', label: 'Late-Afternoon Macro Window (14:50–15:10 ET)' };
  }
  if (mins < 15 * 60 + 50) {
    return { id: 'pm-mid-session', label: 'Final Cash-Session Run-Up (15:11–15:49 ET)' };
  }
  if (mins <= 16 * 60) {
    return { id: 'moc-imbalance', label: 'MOC Imbalance Window (15:50–16:00 ET)' };
  }
  return { id: 'post-cash-futures', label: 'Post-Cash Futures Hours (16:01–17:00 ET)' };
}

export function analyzeNyLunchAfternoonSession(input: NySessionInputs): NySessionAnalysis {
  const safeLow = Number.isFinite(input.morningLow) ? input.morningLow : 100;
  const safeObj = Number.isFinite(input.morningObjective) ? input.morningObjective : 120;
  const safeCur = Number.isFinite(input.currentMorningLevel) ? input.currentMorningLevel : 108;
  const safeLHigh = Math.max(
    Number.isFinite(input.lunchHigh) ? input.lunchHigh : 119,
    Number.isFinite(input.lunchLow) ? input.lunchLow : 116,
  );
  const safeLLow = Math.min(
    Number.isFinite(input.lunchHigh) ? input.lunchHigh : 119,
    Number.isFinite(input.lunchLow) ? input.lunchLow : 116,
  );
  const safeClose = Number.isFinite(input.testClosePrice) ? input.testClosePrice : 120;
  const hour = Math.max(12, Math.min(16, Math.round(input.nyHour)));
  const minute = Math.max(0, Math.min(59, Math.round(input.nyMinute)));

  const totalPlannedMove = Math.max(0.01, Math.abs(safeObj - safeLow));
  const rawProgress =
    safeObj >= safeLow
      ? Math.max(0, safeCur - safeLow)
      : Math.max(0, safeLow - safeCur);
  const completedPercent = Math.min(150, Math.round((rawProgress / totalPlannedMove) * 1000) / 10);
  const remainingDistance =
    safeObj >= safeLow
      ? Math.max(0, Math.round((safeObj - safeCur) * 100) / 100)
      : Math.max(0, Math.round((safeCur - safeObj) * 100) / 100);
  const objectiveReached = remainingDistance <= 0.0001;

  const lunchRangeWidth = Math.round((safeLHigh - safeLLow) * 100) / 100;
  const lunchMidpoint = Math.round(((safeLHigh + safeLLow) / 2) * 100) / 100;

  const win = classifyNySubWindow(hour, minute);

  let branchClass: LunchBranchClassification = 'balanced-no-break';
  let branchLabel = 'Persistent Lunch Balance (No Confirmed Close Outside Range)';
  let branchNote =
    'Price remains inside the declared lunch boundaries; neither continuation nor reversal is confirmed by the clock alone.';

  if (safeClose > safeLHigh) {
    branchClass = 'continuation-candidate';
    branchLabel = 'Above-Lunch Close (Continuation Observation)';
    branchNote = objectiveReached
      ? 'Close sits above the lunch high, but the stated morning objective is already reached—filter carefully against overextension.'
      : 'Close holds above the lunch high while morning target distance remains open; watch whether a return respects the upper edge.';
  } else if (safeClose < safeLLow) {
    branchClass = 'bearish-breakdown';
    branchLabel = 'Below-Lunch Breakdown (Opposing Observation)';
    branchNote =
      'Price closed below the lunch low; continuation requires a separate reclaim, otherwise a deeper retracement toward morning anchors is in play.';
  } else if (safeClose >= safeLLow && safeClose <= safeLHigh && safeClose < lunchMidpoint) {
    branchClass = 'wick-fakeout-reversal';
    branchLabel = 'Lower-Half Close / Possible Failed-Break Setup';
    branchNote =
      'Close fell back into the lower half of the lunch range; check whether an upper-edge wick sweep failed to hold before expecting downside expansion.';
  }

  const totalMinutes = hour * 60 + minute;
  const cashCloseMinutes = 16 * 60;
  const minutesToCashClose = cashCloseMinutes - totalMinutes;

  let expirySeverity: NySessionAnalysis['expirySeverity'] = 'normal';
  let expiryGuidance =
    'Sufficient cash-session horizon remains for a structured PM test if entry conditions actually trigger.';

  if (minutesToCashClose <= 0) {
    expirySeverity = 'post-cash';
    expiryGuidance =
      'Cash equities are closed (16:00 ET). Only futures remain active until the 17:00 ET Globex maintenance break; intraday cash setups have expired.';
  } else if (minutesToCashClose <= 15) {
    expirySeverity = 'late-expiry';
    expiryGuidance =
      'Inside the 15:45–16:00 MOC / 15:50 ET cutoff window: minimal time remains for an intraday fill-to-target cycle; avoid extending into an unplanned overnight hold.';
  } else if (minutesToCashClose <= 45) {
    expirySeverity = 'caution';
    expiryGuidance =
      'Under 45 minutes left before 16:00 ET cash close: enforce your predeclared time-based exit rule and watch for thin or erratic late-session fills.';
  }

  return {
    totalPlannedMove: Math.round(totalPlannedMove * 100) / 100,
    completedPercent,
    remainingDistance,
    objectiveReached,
    lunchRangeWidth,
    lunchMidpoint,
    activeWindowId: win.id,
    activeWindowLabel: win.label,
    branchClass,
    branchLabel,
    branchNote,
    minutesToCashClose,
    expirySeverity,
    expiryGuidance,
  };
}
