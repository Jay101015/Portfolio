import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import {AvatarSheet} from './AvatarSheet';
import {Portrait} from './Portrait';
import {demoStoryboard} from './demo';
import {ArtPreview, ArtStill, artSeconds} from './paper/art';
import {Sheet} from './sheet/Sheet';
import {SheetThumb} from './sheet/SheetThumb';
import {SheetShort} from './sheet/SheetShort';
import {Road} from './sheet/Road';
import {RoadSample} from './sheet/RoadSample';
import {RoadReal} from './sheet/RoadReal';
import {RoadMarked} from './sheet/RoadMarked';
import {IsaPhone, RoadPhone, RoadPhoneShort} from './sheet/RoadPhone';
import {ISA_END} from './sheet/isaBeats';
import {SHORT_SECONDS} from './sheet/isaShorts';
import {IsaShort} from './sheet/IsaShort';
import {First100k, FIRST_END} from './sheet/First100k';
import {Ahead99, AHEAD_END} from './sheet/Ahead99';
import {CashVs, CASHVS_FRAMES} from './sheet/cashvs/Main';
import {CashVsKit, KIT_FRAMES} from './sheet/cashvs/KitDemo';
import {shortSeconds} from './sheet/roadShorts';
import type {Storyboard} from './types';

const FPS = 30;
const meta = ({props}: {props: Storyboard}) => ({durationInFrames: Math.max(1, Math.ceil(props.durationSec * FPS)), fps: FPS});

export const Root: React.FC = () => {
  return (
    <>
      <Composition id="Main" component={Video} width={1920} height={1080} fps={FPS} durationInFrames={FPS * demoStoryboard.durationSec} defaultProps={demoStoryboard} calculateMetadata={meta} />
      <Composition id="Vertical" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={FPS * demoStoryboard.durationSec} defaultProps={demoStoryboard} calculateMetadata={meta} />
      <Composition id="Sheet" component={Sheet} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(FPS * 432)} />
      <Composition id="SheetShort" component={SheetShort} width={1080} height={1920} fps={FPS} durationInFrames={FPS * 20} defaultProps={{from: 0, to: 20, title: ['Short'], words: []}} calculateMetadata={({props}) => ({durationInFrames: Math.round(((props as {to: number}).to - (props as {from: number}).from) * FPS)})} />
      <Composition id="Road" component={Road} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(FPS * 352)} />
      <Composition id="RoadSample" component={RoadSample} width={1920} height={1080} fps={FPS} durationInFrames={FPS * 17} defaultProps={{look: 'cuts' as const}} />
      <Composition id="RoadReal" component={RoadReal} width={1920} height={1080} fps={FPS} durationInFrames={FPS * 17} />
      <Composition id="RoadPhone" component={RoadPhone} width={1920} height={1080} fps={FPS} durationInFrames={FPS * 349} />
      <Composition id="IsaPhone" component={IsaPhone} width={1920} height={1080} fps={FPS} durationInFrames={FPS * ISA_END} />
      <Composition id="First100k" component={First100k} width={1920} height={1080} fps={FPS} durationInFrames={FPS * FIRST_END} />
      <Composition id="Ahead99" component={Ahead99} width={1920} height={1080} fps={FPS} durationInFrames={FPS * AHEAD_END} />
      <Composition id="CashVs" component={CashVs} width={1920} height={1080} fps={FPS} durationInFrames={CASHVS_FRAMES} />
      <Composition id="CashVsKit" component={CashVsKit} width={1920} height={1080} fps={FPS} durationInFrames={KIT_FRAMES} />
      <Composition id="IsaShort" component={IsaShort} width={1080} height={1920} fps={FPS} durationInFrames={FPS * SHORT_SECONDS} defaultProps={{short: 'race'}} />
      <Composition id="RoadPhoneShort" component={RoadPhoneShort} width={1080} height={1920} fps={FPS} durationInFrames={FPS * 30} defaultProps={{short: 'panic'}} calculateMetadata={({props}) => ({durationInFrames: Math.round(shortSeconds((props as {short: string}).short) * FPS)})} />
      <Composition id="RoadMarked" component={RoadMarked} width={1920} height={1080} fps={FPS} durationInFrames={FPS * 349} />
      <Composition id="SheetThumb" component={SheetThumb} width={1280} height={720} fps={FPS} durationInFrames={1} defaultProps={{big: '£1 MILLION', small: 'for £329 a month', pose: 'arms-up'}} />
      <Composition id="Portrait" component={Portrait} width={1000} height={820} fps={FPS} durationInFrames={FPS * 4} defaultProps={{avatar: {}, pose: 'idle', mouth: 0, viseme: 0}} />
      <Composition id="ArtPreview" component={ArtPreview} width={480} height={480} fps={24} durationInFrames={24 * 5} defaultProps={{name: 'piggy'}} calculateMetadata={({props}) => ({durationInFrames: Math.ceil(artSeconds((props as {name: string}).name) * 24)})} />
      <Composition id="ArtStill" component={ArtStill} width={600} height={600} fps={24} durationInFrames={1} defaultProps={{name: 'piggy'}} />
      <Composition id="AvatarSheet" component={AvatarSheet} width={1920} height={1080} fps={FPS} durationInFrames={FPS * 4} defaultProps={{avatar: {}, theme: 'toon'}} />
    </>
  );
};
