import { useCallback, useEffect, useRef, useState } from 'react';

export type StorageStatus = 'hydrating' | 'ready' | 'corrupt';

/** Invalid or inaccessible storage is never overwritten automatically. */
export function useToolStorage<T>(key: string, fallback: T, validate: (value: unknown) => value is T) {
  const [status, setStatus] = useState<StorageStatus>('hydrating');
  const [value, setValue] = useState<T>(fallback);
  const [error, setError] = useState('');
  const lastRaw = useRef<string | null>(null);
  const fallbackRef = useRef(fallback);
  const validateRef = useRef(validate);
  fallbackRef.current = fallback;
  validateRef.current = validate;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      setValue(fallbackRef.current);
      setError('');
      lastRaw.current = null;
      setStatus('ready');
      return;
    }

    if (!raw) {
      setValue(fallbackRef.current);
      setError('');
      lastRaw.current = null;
      setStatus('ready');
      return;
    }

    try {
      const envelope = JSON.parse(raw);
      if (envelope?.version !== 1 || !validateRef.current(envelope.value)) {
        throw new Error('invalid');
      }
      setValue(envelope.value as T);
      setError('');
      lastRaw.current = raw;
      setStatus('ready');
    } catch {
      setValue(fallbackRef.current);
      setError('Saved data could not be read. It has not been overwritten. Export a backup before resetting this browser’s data.');
      lastRaw.current = null;
      setStatus('corrupt');
    }
  }, [key]);

  const save = useCallback((next: T): boolean => {
    if (status === 'corrupt' || typeof window === 'undefined') return false;
    try {
      if (window.localStorage.getItem(key) !== lastRaw.current) {
        setError('Saved data changed in another tab. Export your current work, then reload to use the latest copy. No stored data was overwritten.');
        setValue(next);
        return false;
      }
      const serialized = JSON.stringify({ version: 1, value: next });
      window.localStorage.setItem(key, serialized);
      lastRaw.current = serialized;
      setValue(next);
      setError('');
      setStatus('ready');
      return true;
    } catch {
      setError('This browser could not save your changes. Keep this page open and export a backup before leaving.');
      setValue(next);
      return false;
    }
  }, [key, status]);

  return { value, save, error, unreadable: status === 'corrupt', status };
}

export const isBooleanRecord = (value: unknown): value is Record<string, boolean> => Boolean(value) && typeof value === 'object' && !Array.isArray(value) && Object.values(value).every(v => typeof v === 'boolean');

export function downloadJson(name: string, data: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
