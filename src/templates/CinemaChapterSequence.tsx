import type { ReactNode } from 'react';
import { AbsoluteFill, Freeze, Sequence, useCurrentFrame } from 'remotion';
import { TransitionLayers, type TransitionMode } from '../components/FxCinematicTransitions';
import { getVideoStyle, VideoStyleProvider } from '../styles';

interface Shot {
  content: ReactNode;
  transitionToNext?: TransitionMode;
  firstFrame?: number;
  readingFrame?: number;
  playThrough?: boolean;
}

export function CinemaChapterSequence({ styleId, chapters, duration, shots, overlapFrames }: {
  styleId: string;
  chapters: { frame: number; label: string }[];
  duration: number;
  shots: Shot[];
  overlapFrames?: number;
}) {
  const frame = useCurrentFrame();
  const style = getVideoStyle(styleId, 'editorial');
  const overlap = overlapFrames ?? 12;
  const lead = Math.floor(overlap / 2);
  const tail = overlap - lead;
  const cut = chapters.findIndex((chapter, i) =>
    i > 0 && frame >= chapter.frame - lead && frame < chapter.frame + tail);

  function shotAt(index: number) {
    const chapter = chapters[index];
    const shot = shots[index];
    const start = chapter.frame - (index === 0 ? 0 : lead);
    const next = chapters[index + 1];
    if (shot.playThrough) {
      // 实录按源时间连续播放，镜头停稳后操作与音频仍可继续。
      return <Sequence key={chapter.frame} name={chapter.label} from={start}
        durationInFrames={(next ? next.frame + tail : duration) - start} layout="none">{shot.content}</Sequence>;
    }
    const cleanEnd = next ? next.frame - lead : duration;
    const length = cleanEnd - start;
    // 出转场前留足一秒读图。旧镜头的落定时刻可晚于短章的帧预算，按本地时钟取样。
    const holdAt = length - 24;
    const first = shot.firstFrame ?? 0;
    const last = shot.readingFrame ?? holdAt;
    const progress = Math.min(1, Math.max(0, (frame - start) / holdAt));
    const sample = Math.round(first + (last - first) * progress);
    return <Freeze key={chapter.frame} frame={start + sample}>
      <Sequence name={chapter.label} from={start} durationInFrames={Math.max(length, last + 1)} layout="none">
        {shot.content}
      </Sequence>
    </Freeze>;
  }

  const index = chapters.filter(chapter => chapter.frame <= frame).length - 1;
  return <VideoStyleProvider style={style}><AbsoluteFill style={{ overflow: 'hidden', background: style.colors.canvasBg }}>
    {cut > 0
      ? <TransitionLayers mode={shots[cut - 1].transitionToNext ?? 'slash-wipe'}
          progress={overlapFrames === undefined ? (frame - chapters[cut].frame + lead) / (overlap - 1)
            : (frame - chapters[cut].frame + lead + 1) / (overlap + 1)}
          from={shotAt(cut - 1)} to={shotAt(cut)} />
      : shotAt(index)}
  </AbsoluteFill></VideoStyleProvider>;
}
