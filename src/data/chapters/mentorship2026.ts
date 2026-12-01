import edition from './mentorship2026Edition.json';
import type {TextbookChapter} from '../../types';
export { mentorship2026Ids, hasMentorship2026Edition, mentorship2026Hub, mentorship2026Related } from '../../utils/deliveryEdition';
export const mentorship2026Chapters = edition as TextbookChapter[];
