// A stand-in for the video runtime, for tools/check.ts only: the current frame is a plain variable, so a section
// can be drawn to a string in node, frame by frame, with no browser.
import React from 'react';

export const clock = {frame: 0};
export const useCurrentFrame = () => clock.frame;
export const AbsoluteFill: React.FC<{children?: React.ReactNode; style?: React.CSSProperties}> = ({children}) => <div>{children}</div>;
export const fontsReady = Promise.resolve([]);
