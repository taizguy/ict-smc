import type { ComponentType } from 'react';
import type { MasoodLecturesPanelProps } from './MasoodLecturesPanel';
import type { AnimationKind } from './MasoodAnimatedExplainer';

export interface MasoodPanelsBundle {
  MasoodLecturesPanel: ComponentType<MasoodLecturesPanelProps>;
  MasoodAnimatedExplainer: ComponentType<{ initialType?: AnimationKind; onSelectType?: (type: AnimationKind) => void }>;
}

let registeredPanels: MasoodPanelsBundle | null = null;

export function registerMasoodPanels(panels: MasoodPanelsBundle) {
  registeredPanels = panels;
}

export function getRegisteredMasoodPanels(): MasoodPanelsBundle | null {
  return registeredPanels;
}
