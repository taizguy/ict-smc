import { hasMentorship2025Edition, hasMentorship2026Edition } from '../../utils/deliveryEdition';
import type { DeliverySupport } from './deliverySupportLabels';

let ssrRegistry: Record<number, DeliverySupport> | undefined;
const cache = new Map<number, DeliverySupport | undefined>();

export function registerDeliverySupport(map: Record<number, DeliverySupport>): void {
  ssrRegistry = map;
}

export function getRegisteredDeliverySupport(chapterId: number): DeliverySupport | undefined {
  if (ssrRegistry) return ssrRegistry[chapterId];
  return cache.get(chapterId);
}

export async function loadChapterSupport(chapterId: number): Promise<DeliverySupport | undefined> {
  if (ssrRegistry) return ssrRegistry[chapterId];
  if (cache.has(chapterId)) return cache.get(chapterId);

  let result: DeliverySupport | undefined;
  if (hasMentorship2025Edition(chapterId)) {
    const mod = await import('./mentorship2025Support.json');
    result = (mod.default as Record<string, DeliverySupport>)[String(chapterId)];
  } else if (hasMentorship2026Edition(chapterId)) {
    const mod = await import('./mentorship2026Support.json');
    result = (mod.default as Record<string, DeliverySupport>)[String(chapterId)];
  } else if (chapterId >= 13 && chapterId <= 16) {
    const mod = await import('./deliveryBaseSupport');
    result = mod.deliveryBaseSupport[chapterId];
  }
  cache.set(chapterId, result);
  return result;
}
