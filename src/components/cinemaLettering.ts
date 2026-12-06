import type { CSSProperties } from 'react';

// 注册表的字数限制同时允许中西文，按字面宽度留出两侧的切边余量。
export function fitLine(text: string, width: number, cap: number) {
  const em = Array.from(text).reduce((sum, char) => {
    if (/\s/.test(char)) return sum + .33;
    return sum + (char.charCodeAt(0) < 128 ? .68 : 1.03);
  }, 0);
  return Math.min(cap, width / Math.max(1, em));
}

export function specularFill(time: number, base: string, glint: string): CSSProperties {
  const sweep = 50 + 50 * Math.sin(time * 1.8 - 1.23);
  return {
    color: 'transparent',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    backgroundImage: `linear-gradient(108deg, ${base} 22%, ${glint} 40%, ${base} 53%, ${base} 64%, ${glint} 82%, ${base} 95%)`,
    backgroundSize: '260% 100%',
    backgroundPosition: `${100 - sweep}% 50%`,
  };
}
