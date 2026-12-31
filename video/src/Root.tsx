import React from 'react';
import { Composition } from 'remotion';
import { NewYear, newYearFrames } from './videos/00-new-year-2027/Video';

const shape = { width: 1080, height: 1920, fps: 30 };

export const Root: React.FC = () => (
  <>
    <Composition id="new-year-2027" component={NewYear} durationInFrames={newYearFrames} {...shape} />
  </>
);
