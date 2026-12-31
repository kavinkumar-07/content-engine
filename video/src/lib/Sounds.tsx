import React from 'react';
import { Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import kit from './sounds.json';

// [frame, sound, volume]. The frame is the moment the sound should hit; its lead-in is worked out from the kit.
// Add more sounds with: node scripts/get-sounds.mjs <name>
export type Cue = [number, keyof typeof kit, number?];

export const Sounds: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {cues.map(([at, name, volume = 1], i) => (
        <Sequence key={i} from={Math.round(at - kit[name].sync * fps)} durationInFrames={Math.ceil(kit[name].seconds * fps) + 1}>
          <Audio src={staticFile(`sfx/kit/${name}.wav`)} volume={volume} />
        </Sequence>
      ))}
    </>
  );
};
