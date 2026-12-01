import { deliveryBaseSupport, deliveryBaseSupportUrdu } from './deliveryBaseSupport';
import {
  deliveryLinkReasons,
  deliverySupportLabelUrdu,
  deliverySupportLabels,
  type DeliverySupport,
} from './deliverySupportLabels';
import mentorshipSupport from './mentorship2025Support.json';
import support2026 from './mentorship2026Support.json';

// One source for visible answers and the corresponding FAQPage graph node (SSR/build-time aggregate).
export type { DeliverySupport };
export { deliverySupportLabels, deliveryLinkReasons };
export const deliverySupportUrdu: Record<string, string> = {
  ...deliveryBaseSupportUrdu,
  ...deliverySupportLabelUrdu,
};
export const deliverySupport: Record<number, DeliverySupport> = {
  ...deliveryBaseSupport,
};

Object.assign(deliverySupport, mentorshipSupport, support2026);
