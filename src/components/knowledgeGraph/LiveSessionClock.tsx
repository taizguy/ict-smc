import React, { useEffect, useState } from 'react';

export type NySessionId = 'asian' | 'london' | 'ny_am' | 'ny_lunch' | 'ny_pm' | 'off';

interface SessionSnapshot {
  timeText: string;
  sessionId: NySessionId;
}

function getNySessionSnapshot(): SessionSnapshot {
  const now = new Date();
  const timeText = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  const mins = hour * 60 + minute;

  let sessionId: NySessionId = 'off';
  if (mins >= 20 * 60 || mins < 0) sessionId = 'asian';
  else if (mins >= 2 * 60 && mins < 5 * 60) sessionId = 'london';
  else if (mins >= 8 * 60 + 30 && mins < 11 * 60) sessionId = 'ny_am';
  else if (mins >= 12 * 60 && mins < 13 * 60 + 30) sessionId = 'ny_lunch';
  else if (mins >= 13 * 60 + 30 && mins < 16 * 60) sessionId = 'ny_pm';

  return { timeText, sessionId };
}

const EN_SESSION_LABELS: Record<NySessionId, string> = {
  asian: 'Asian Range',
  london: 'London KZ',
  ny_am: 'NY AM KZ',
  ny_lunch: 'NY Lunch',
  ny_pm: 'NY PM KZ',
  off: 'Off-Session',
};

export const LiveSessionClock: React.FC<{
  ur?: boolean;
  sessionLabels?: Record<NySessionId, string>;
}> = ({ ur = false, sessionLabels }) => {
  const [snap, setSnap] = useState<SessionSnapshot>(() => getNySessionSnapshot());

  useEffect(() => {
    const id = window.setInterval(() => setSnap(getNySessionSnapshot()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const labels = sessionLabels || EN_SESSION_LABELS;
  const isWarning = snap.sessionId === 'ny_lunch';
  const isActiveKz =
    snap.sessionId === 'london' || snap.sessionId === 'ny_am' || snap.sessionId === 'ny_pm';

  return (
    <div className="kg-clock" aria-label={ur ? 'نیویارک سیشن کا وقت' : 'Live New York session time'}>
      <span
        className={`kg-dot ${isWarning ? 'is-warn' : isActiveKz ? 'is-active' : 'is-idle'}`}
        aria-hidden="true"
      />
      <bdi dir="ltr" className="kg-clock-time">
        {snap.timeText} ET
      </bdi>
      <span className="kg-clock-sep" aria-hidden="true">
        ·
      </span>
      <span className="kg-clock-session">{labels[snap.sessionId]}</span>
    </div>
  );
};
