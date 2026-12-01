export function getComparisonSlug(comparisonId: string): string {
  return comparisonId.replace(/_/g, '-');
}

export function getComparisonUrl(comparisonId: string): string {
  const slug = getComparisonSlug(comparisonId);
  return `/tools/compare/${slug}/`;
}
