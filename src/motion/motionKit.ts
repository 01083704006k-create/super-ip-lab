/*
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2026 table-video contributors
 * 改写自 duoduoler-ops/Table-VideoSOP 的 MIT motion-kit.cjs 与 timing.cjs。
 * 许可正文见仓库 LICENSE。只移植运动内核，不引入参考项目的其他素材。
 */
type Ease = (progress: number) => number;

export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
export const framesToSeconds = (frame: number, fps: number): number => frame / fps;
export const secondsToFrames = (seconds: number, fps: number): number => Math.round(seconds * fps);

export function window01(t: number, start: number, end: number): number {
  return end <= start ? Number(t >= start) : clamp01((t - start) / (end - start));
}

function cubicBezier(x1: number, y1: number, x2: number, y2: number): Ease {
  const value = (t: number, a: number, b: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
  return (raw) => {
    const p = clamp01(raw);
    if (p === 0 || p === 1) return p;
    // 先反解时间轴，再读取同一曲线位置的进度，不将时间直接当作贝塞尔参数。
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 32; i++) {
      const mid = (lo + hi) / 2;
      if (value(mid, x1, x2) < p) lo = mid;
      else hi = mid;
    }
    return value((lo + hi) / 2, y1, y2);
  };
}

export const ease = {
  camera: cubicBezier(.3, 0, .25, 1),
  push: cubicBezier(.35, .1, .25, 1),
  reveal: cubicBezier(.16, 1, .3, 1),
  travel: cubicBezier(.22, .72, .22, 1),
  process: (p: number) => {
    const x = clamp01(p);
    return x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  },
  leave: cubicBezier(.5, 0, .75, .4),
  fall: (p: number) => clamp01(p) ** 2,
};

export const LAG = { near: 3 / 60, mid: 5 / 60, far: 7 / 60 } as const;
export const seg = (t: number, start: number, end: number, curve: Ease = ease.process): number =>
  curve(window01(t, start, end));

export function bump(t: number, start: number, duration: number): number {
  const u = (t - start) / duration;
  return duration > 0 && u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0;
}

export function dampedStep(dt: number, { zeta = .55, omega = 9.5 } = {}): number {
  if (dt <= 0) return 0;
  // 同时支持欠阻尼、临界阻尼和过阻尼，避免 zeta=1 时除零。
  if (zeta === 1) return 1 - Math.exp(-omega * dt) * (1 + omega * dt);
  const wd = omega * Math.sqrt(Math.abs(1 - zeta * zeta));
  if (zeta > 1) {
    const a = zeta * omega;
    return 1 - ((1 + a / wd) * Math.exp((-a + wd) * dt) + (1 - a / wd) * Math.exp((-a - wd) * dt)) / 2;
  }
  return 1 - Math.exp(-zeta * omega * dt) * (Math.cos(wd * dt) + zeta * omega / wd * Math.sin(wd * dt));
}

export function sway(dt: number, { hz = 1.4, decay = 3.2, span = 1.4 } = {}): number {
  return dt > 0 && dt < span ? Math.sin(dt * 2 * Math.PI * hz) * Math.exp(-dt * decay) : 0;
}

export function press(dt: number, { rise = .05, tau = .11, span = .5 } = {}): number {
  return dt > 0 && dt < span ? Math.sin(clamp01(dt / rise) * Math.PI / 2) * Math.exp(-dt / tau) : 0;
}

export function shake(dt: number, { hz = 9, decay = 11, span = .34 } = {}): number {
  return sway(dt, { hz, decay, span });
}

export function respond<Event extends { t: number }>(
  t: number, events: readonly Event[], fn: (dt: number, event: Event) => number, { lag = LAG.near as number } = {},
): number {
  return events.reduce((sum, event) => {
    const dt = t - (event.t + lag);
    return dt > 0 ? sum + fn(dt, event) : sum;
  }, 0);
}

export function actionEnvelope(t: number, start: number, {
  anticipation = .14, release = .16, squash = .07, stretch = .05, settle = .02,
} = {}): number {
  const prep = seg(t, start - anticipation, start) * (1 - seg(t, start, start + .06));
  return squash * prep - stretch * bump(t, start, release) + settle * bump(t, start + release, release);
}

export function drop(t: number, t0: number, t1: number, height: number) {
  if (t < t0) return { y: -height, squash: 0, contact: false, follower: 0 };
  if (t < t1) {
    const u = seg(t, t0, t1, ease.fall);
    return { y: -height * (1 - u), squash: -.05 * u, contact: false, follower: 0 };
  }
  const dt = t - t1;
  const squash = dt < .05 ? .09 * dt / .05
    : dt < .15 ? .09 - .115 * (dt - .05) / .1
    : dt < .32 ? -.025 * (1 - (dt - .15) / .17) : 0;
  const follower = respond(t, [{ t: t1 }], (delayed) =>
    delayed < .34 ? Math.sin(Math.PI * delayed / .17) * Math.exp(-delayed / .16) : 0);
  return { y: 0, squash, contact: true, follower };
}

type TimeWindow = { start: number; end: number };
type Beat = { id: string; at: number; dur: number };
type Gap = TimeWindow & { duration: number };

export function findGaps(windows: readonly TimeWindow[], {
  minGap = .5, from, to,
}: { minGap?: number; from?: number | null; to?: number | null } = {}): Gap[] {
  const sorted = [...windows].sort((a, b) => a.start - b.start);
  const gaps: Gap[] = [];
  let cursor = from ?? sorted[0]?.start ?? 0;
  const limit = to ?? Infinity;
  const append = (end: number) => {
    const duration = end - cursor;
    if (duration > 0 && duration >= minGap) gaps.push({ start: cursor, end, duration });
  };
  for (const window of sorted) {
    if (window.start >= limit) break;
    if (window.end <= window.start || window.end <= cursor) continue;
    append(window.start);
    cursor = Math.max(cursor, window.end);
  }
  if (to != null) append(to);
  return gaps;
}

export function chain(beats: readonly Beat[], { overlap = .12, lead = .1, minGap = .5 } = {}) {
  const windows: (TimeWindow & { id: string })[] = [];
  for (const beat of [...beats].sort((a, b) => a.at - b.at)) {
    const start = beat.at - lead;
    const previous = windows.at(-1);
    if (previous && start - previous.end < minGap) previous.end = Math.max(previous.end, start + overlap);
    windows.push({ id: beat.id, start, end: start + beat.dur });
  }
  return { windows, gaps: findGaps(windows, { minGap }) };
}

export const cameraTiming = (start: number, end: number, curve: Ease = ease.camera) =>
  (t: number): number => seg(t, start, end, curve);

export function clipRevealStyle(progress: number, direction: 'right' | 'left' | 'up' | 'down' = 'right') {
  const remaining = (1 - clamp01(progress)) * 100 + '%';
  const edges = { right: `0 ${remaining} 0 0`, left: `0 0 0 ${remaining}`,
    up: `${remaining} 0 0 0`, down: `0 0 ${remaining} 0` };
  return { clipPath: `inset(${edges[direction]})` };
}
