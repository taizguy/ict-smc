import React from 'react';
import { BacktestLabWorkspace } from './BacktestLabWorkspace';

export interface TradeSimulatorWorkspaceProps {
  initialReplaySlug?: string;
}

export const TradeSimulatorWorkspace: React.FC<TradeSimulatorWorkspaceProps> = ({
  initialReplaySlug = 'ict-2022-model',
}) => {
  return <BacktestLabWorkspace initialPresetSlug={initialReplaySlug} />;
};

export default TradeSimulatorWorkspace;
