export type CaseFamily = 'remaining' | 'silver' | 'breaker' | 'guided';

const cache = new Map<string, Promise<unknown>>();

export function loadPracticeCase<T>(family: CaseFamily, id: string): Promise<T> {
  if (!/^[a-z0-9-]+$/i.test(id)) {
    return Promise.reject(new Error(`Invalid practice case id: ${id}`));
  }
  if (typeof window === 'undefined') {
    return Promise.reject(new Error(`Practice case ${family}/${id} is only fetched in browser`));
  }
  const key = `${family}/${id}`;
  const existing = cache.get(key);
  if (existing) return existing as Promise<T>;

  const promise = fetch(`/data/practice-v2/cases/${family}/${id}.json`)
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to load practice case ${key} (${res.status})`);
      }
      return res.json() as Promise<T>;
    })
    .catch((err) => {
      cache.delete(key);
      throw err;
    });

  cache.set(key, promise);
  return promise;
}
