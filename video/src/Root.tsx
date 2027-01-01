import React from 'react';
import { Composition, Still } from 'remotion';
import { NewYear, newYearFrames } from './videos/00-new-year-2027/Video';
import { LongChat, LongChatCover, longChatFrames } from './videos/01-long-chat-tokens/Video';

const shape = { width: 1080, height: 1920, fps: 30 };

export const Root: React.FC = () => (
  <>
    <Composition id="new-year-2027" component={NewYear} durationInFrames={newYearFrames} {...shape} />
    <Composition id="long-chat-tokens" component={LongChat} durationInFrames={longChatFrames} {...shape} />
    <Still id="long-chat-cover" component={LongChatCover} width={shape.width} height={shape.height} />
  </>
);
