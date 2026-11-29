export const mentorship2025Ids = [24, 58, 25, 59, 26, 60, 53, 61, 62, 27, 63, 64];
export const hasMentorship2025Edition = (id: number) => mentorship2025Ids.includes(id);

export const mentorship2026Ids = [47, 48, 65, 50, 66, 67, 68, 69, 49, 52, 51, 70];
export const hasMentorship2026Edition = (id: number) => mentorship2026Ids.includes(id);

export const hasDeliveryEdition = (id: number) =>
  (id >= 13 && id <= 16) || hasMentorship2025Edition(id) || hasMentorship2026Edition(id);

/** Publication date confirmed by the author on 28 October 2026; no inferred backdating. */
export const alchemyDates = {
  published: { iso: '2026-10-28', label: '28 October 2026' },
  updated: { iso: '2026-10-28', label: '28 October 2026' },
  sourceReview: { iso: '2026-10-27', label: '27 October 2026' },
};
