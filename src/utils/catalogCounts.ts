import { chapterRoutes, masoodLectureCount } from '../data/routeCatalog.generated';
export const chapterCount = chapterRoutes.filter(c=>c.status==='published').length;
export const lectureCount = masoodLectureCount;
