import React from 'react';
import { Composition } from 'remotion';
import './boxclub/fonts';
import { DURATION, FPS, TysonEpisode } from './Tyson';

export const RemotionRoot: React.FC = () => (
  <Composition id="Tyson" component={TysonEpisode} fps={FPS} width={1080} height={1920} durationInFrames={Math.round(DURATION * FPS)} />
);
