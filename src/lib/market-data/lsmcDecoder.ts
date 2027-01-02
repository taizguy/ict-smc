import type { OhlcvBar } from '../../data/marketData/ndx100Store';

export interface LsmcColumnarBars {
  version: number;
  tickScale: number;
  barCount: number;
  baseTs: number;
  ts: Uint32Array;
  open: Int32Array;
  high: Int32Array;
  low: Int32Array;
  close: Int32Array;
  volume: Float64Array;
}

export function decodeLsmcV2(buffer: ArrayBuffer): LsmcColumnarBars {
  const u = new Uint8Array(buffer);
  const dv = new DataView(buffer);
  if (u.length < 16 || u[0] !== 76 || u[1] !== 83 || u[2] !== 77 || u[3] !== 67) throw new Error('Bad LSMC');
  const version = dv.getUint16(4, true);
  if (version !== 2) throw new Error('Bad v' + version);
  const tickScale = dv.getUint16(6, true);
  const n = dv.getUint32(8, true);
  const baseTs = dv.getUint32(12, true);

  let p = 16;
  const uv = (): number => {
    let v = 0, m = 1, b = 0;
    do {
      b = u[p++];
      v += (b & 127) * m;
      m *= 128;
    } while (b > 127);
    return v;
  };
  const sv = (): number => {
    const v = uv();
    return v % 2 ? -((v + 1) / 2) : v / 2;
  };

  const ts = new Uint32Array(n);
  const open = new Int32Array(n);
  const high = new Int32Array(n);
  const low = new Int32Array(n);
  const close = new Int32Array(n);
  const volume = new Float64Array(n);

  let t = baseTs;
  for (let i = 0; i < n; i++) ts[i] = t += uv();
  for (let i = 0; i < n; i++) open[i] = sv();
  for (let i = 0; i < n; i++) high[i] = uv();
  for (let i = 0; i < n; i++) low[i] = uv();

  let pc = 0;
  for (let i = 0; i < n; i++) {
    const o = pc + open[i];
    const c = o + sv();
    open[i] = o;
    close[i] = c;
    high[i] = (o > c ? o : c) + high[i];
    low[i] = (o < c ? o : c) - low[i];
    pc = c;
  }
  for (let i = 0; i < n; i++) volume[i] = uv();

  return { version, tickScale, barCount: n, baseTs, ts, open, high, low, close, volume };
}

export function toOhlcvBars(c: LsmcColumnarBars): OhlcvBar[] {
  const { barCount: n, tickScale: s, ts, open, high, low, close, volume } = c;
  const out = new Array<OhlcvBar>(n);
  for (let i = 0; i < n; i++) {
    out[i] = {
      time: ts[i],
      open: open[i] / s,
      high: high[i] / s,
      low: low[i] / s,
      close: close[i] / s,
      volume: volume[i],
    };
  }
  return out;
}
