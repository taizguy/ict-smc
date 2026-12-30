import type { ReactNode } from 'react';
import type { RdrbCinemaScenario, RdrbSyntheticBar } from '../utils/rdrbMath';

/** 2D SVG Motion Stage with complete synchronous SSR and zero WebGL bloat. */
export function RdrbScene({
  scenario = 'bullish-bpr',
  staticOnly = false,
  mark,
  children,
}: {
  bars: RdrbSyntheticBar[];
  count: number;
  scenario?: RdrbCinemaScenario;
  reduced?: boolean;
  staticOnly?: boolean;
  mark: string;
  children: ReactNode;
}) {
  return (
    <div className="rdrb-cinema" data-scene-ready="false" data-scene-scenario={scenario}>
      <div className="rdrb-cinema-fallback">
        {children}
      </div>
      {!staticOnly && (
        <span className="rdrb-cinema-mark" aria-hidden="true">
          {mark}
        </span>
      )}
    </div>
  );
}
