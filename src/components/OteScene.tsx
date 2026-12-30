import type { ReactNode } from 'react';
import type { OteSyntheticBar } from '../utils/oteMath';

/** 2D SVG Motion Stage with complete synchronous SSR and zero WebGL bloat. */
export function OteScene({
  bear = false,
  staticOnly = false,
  mark,
  children,
}: {
  bars: OteSyntheticBar[];
  count: number;
  bear?: boolean;
  reduced?: boolean;
  staticOnly?: boolean;
  mark: string;
  children: ReactNode;
}) {
  return (
    <div className="ote-cinema" data-scene-ready="false" data-scene-polarity={bear ? 'bearish' : 'bullish'}>
      <div className="ote-cinema-fallback">
        {children}
      </div>
      {!staticOnly && (
        <span className="ote-cinema-mark" aria-hidden="true">
          {mark}
        </span>
      )}
    </div>
  );
}
