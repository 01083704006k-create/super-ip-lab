import React, { createContext, useContext } from 'react';
import type { VideoStyleTokens } from './types';
import { crispVioletTokens } from './crisp-violet/tokens';

const VideoThemeContext = createContext<VideoStyleTokens>(crispVioletTokens);

export interface VideoStyleProviderProps {
  style?: VideoStyleTokens;
  children: React.ReactNode;
}

export const VideoStyleProvider: React.FC<VideoStyleProviderProps> = ({
  style = crispVioletTokens,
  children,
}) => {
  const cssVars: React.CSSProperties = {
    ['--vsk-canvas-bg' as string]: style.colors.canvasBg,
    ['--vsk-canvas-alt' as string]: style.colors.canvasBgAlt,
    ['--vsk-card-bg' as string]: style.colors.cardBg,
    ['--vsk-card-subtle' as string]: style.colors.cardSubtleBg,
    ['--vsk-ink' as string]: style.colors.inkPrimary,
    ['--vsk-ink-sub' as string]: style.colors.inkSecondary,
    ['--vsk-ink-caption' as string]: style.colors.inkCaption,
    ['--vsk-accent' as string]: style.colors.accent,
    ['--vsk-accent-bright' as string]: style.colors.accentBright,
    ['--vsk-accent-soft' as string]: style.colors.accentSoft,
    ['--vsk-border' as string]: style.colors.border,
    ['--vsk-success' as string]: style.colors.success,
    ['--vsk-success-soft' as string]: style.colors.successSoft,
    ['--vsk-warn' as string]: style.colors.warn,
    ['--vsk-warn-soft' as string]: style.colors.warnSoft,
    ['--vsk-danger' as string]: style.colors.danger,
    ['--vsk-danger-soft' as string]: style.colors.dangerSoft,
    ['--vsk-font-display' as string]: style.typography.displayFont,
    ['--vsk-font-body' as string]: style.typography.bodyFont,
    ['--vsk-font-mono' as string]: style.typography.monoFont,
  };

  return (
    <VideoThemeContext.Provider value={style}>
      <div
        style={{
          ...cssVars,
          width: '100%',
          height: '100%',
          fontFamily: style.typography.bodyFont,
          color: style.colors.inkPrimary,
        }}
      >
        {children}
      </div>
    </VideoThemeContext.Provider>
  );
};

export const useVideoTheme = (): VideoStyleTokens => useContext(VideoThemeContext);
