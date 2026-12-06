import type { ComponentProps } from 'react';
import { DirectoryGridCard, EndingCtaCard, KineticHookHero, LayeredArchitectureStack, ScreencastFocusShell } from '../../components';
import { CinemaChapterSequence } from '../CinemaChapterSequence';
import { defaultSoftwareTutorialProps } from './demoProps';
import meta from './meta.json';

export interface SoftwareTutorialVideoProps {
  styleId?: string;
  opening?: ComponentProps<typeof KineticHookHero>;
  directory?: ComponentProps<typeof DirectoryGridCard>;
  screencast?: ComponentProps<typeof ScreencastFocusShell>;
  concept?: ComponentProps<typeof LayeredArchitectureStack>;
  ending?: ComponentProps<typeof EndingCtaCard>;
}

export const SOFTWARE_TUTORIAL_TIMELINE = {
  fps: meta.fps, openingFrames: 84, directoryFrames: 90, screencastFrames: 108,
  conceptFrames: 96, endingFrames: 78, totalFrames: meta.durationInFrames,
} as const;

const t = SOFTWARE_TUTORIAL_TIMELINE;
export const SOFTWARE_TUTORIAL_CHAPTERS = [
  { frame: 0, label: '01 开场钩子' },
  { frame: t.openingFrames, label: '02 焦点目录' },
  { frame: t.openingFrames + t.directoryFrames, label: '03 推镜录屏' },
  { frame: t.openingFrames + t.directoryFrames + t.screencastFrames, label: '04 架构原理' },
  { frame: t.totalFrames - t.endingFrames, label: '05 档案收尾' },
];

export function SoftwareTutorialVideo(props: SoftwareTutorialVideoProps) {
  const base = defaultSoftwareTutorialProps;
  const screen = { ...base.screencast, ...props.screencast };
  return <CinemaChapterSequence styleId={props.styleId ?? base.styleId} duration={t.totalFrames}
    chapters={SOFTWARE_TUTORIAL_CHAPTERS} overlapFrames={6} shots={[
      { content: <KineticHookHero {...base.opening} {...props.opening} />, firstFrame: 18, transitionToNext: 'slash-wipe' },
      { content: <DirectoryGridCard {...base.directory} {...props.directory} />, transitionToNext: 'whip-pan' },
      { content: <ScreencastFocusShell {...screen} />, playThrough: Boolean(screen.videoSrc), transitionToNext: 'light-leak' },
      { content: <LayeredArchitectureStack {...base.concept} {...props.concept} />, readingFrame: 72, transitionToNext: 'flip-3d' },
      { content: <EndingCtaCard {...base.ending} {...props.ending} /> },
    ]} />;
}
