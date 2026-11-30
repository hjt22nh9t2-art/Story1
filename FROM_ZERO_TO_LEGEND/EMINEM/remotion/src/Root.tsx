import React from 'react';
import { Composition } from 'remotion';
import './boxclub/fonts';
import { DURATION, FPS, EpisodeComp } from './Episode';

export const RemotionRoot: React.FC = () => (
  <Composition id="Episode" component={EpisodeComp} fps={FPS} width={1080} height={1920} durationInFrames={Math.round(DURATION * FPS)} />
);
